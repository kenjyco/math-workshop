const left = 36;
const right = 284;
const width = right - left;
const ink = 'var(--ink)';
const action = 'var(--action-ink)';
const boundary = 'var(--boundary)';
const filled = 'var(--soft)';
const paper = 'var(--surface)';
const letters = 'ABCDEFGHI';

function canvas(ui, parts, height) {
  const {frame, art, place, point} = ui.diagram(parts.scene, 'fraction-lines', height);
  const line = (x1, y1, x2, y2, extra) => ui.svg(art, 'line', {
    x1, y1, x2, y2, stroke: ink, 'stroke-width': 1.5, ...extra,
  });
  const box = (x, y, w, h, extra) => ui.svg(art, 'rect', {
    x, y, width: w, height: h, fill: 'none', stroke: ink, 'stroke-width': 1.5, ...extra,
  });
  const dot = (x, y, r, extra) => ui.svg(art, 'circle', {cx: x, cy: y, r, fill: ink, ...extra});
  const label = (x, y, text) => ui.svgLabel(art, x, y, text);
  function bracket(a, b, y, text) {
    if (b <= a) return;
    ui.svg(art, 'path', {d: `M ${a} ${y - 5} v 5 H ${b} v -5`, stroke: ink, fill: 'none'});
    if (text) label((a + b) / 2, y + 18, text);
  }
  function arcs(at, count, y) {
    for (let i = 0; i < count; i++) {
      const a = at(i), b = at(i + 1), t = Math.min(1, count - i);
      const endY = y - 72 * t * (1 - t);
      // A partial quadratic gives the same path as the committed jump, not a
      // sequence of shorter jumps as the point travels across the interval.
      ui.svg(art, 'path', {
        d: `M ${a} ${y} Q ${a + (b - a) * t / 2} ${y - 36 * t} ${a + (b - a) * t} ${endY}`,
        fill: 'none', stroke: action, 'stroke-width': 2, 'data-fraction-jump': '',
      });
      if (t === 1) dot(b, y, 3);
    }
    const t = count % 1;
    return y - 72 * t * (1 - t);
  }
  const guide = (x, top, bottom) => line(x, top, x, bottom, {stroke: action, 'stroke-dasharray': '4 3'});
  const tab = (name, cue) => ui.dragTab(frame, name, cue);
  const endpoint = (name, y, above = 26, hitWidth = 56) => {
    // The point itself is the visual grip. Keep the invisible hit region on a
    // stable layer, even when drawing or previewing another interval.
    // Append a separate SVG group after art so redraws cannot break capture.
    const overlay = ui.svg(frame, 'svg', {viewBox: `0 0 320 ${height}`, 'aria-hidden': 'true',
      style: 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'});
    // At the narrowest enlarged-text layout, 70 diagram units give a 48 CSS pixel target.
    const w = Math.max(70, hitWidth), h = Math.max(70, above + 26);
    const top = Math.max(0, Math.min(height - h, y - above - (h - above - 26) / 2));
    const handle = ui.svg(overlay, 'rect', {x: -w / 2, y: top, width: w, height: h,
      fill: 'transparent', style: 'cursor:grab;pointer-events:all'});
    ui.svg(handle, 'title', {}).textContent = name;
    return handle;
  };
  const position = (handle, x) => handle.setAttribute('transform', `translate(${x} 0)`);
  const control = (name, text, run, parent = parts.actions) => {
    const node = ui.button(parent, name, text);
    node.addEventListener('click', () => { ui.interrupt(frame); run(); });
    return node;
  };
  const committed = () => `${parts.current.textContent} ${parts.equation.textContent}`;
  const announce = (text = committed()) => { parts.status.textContent = text; };
  function readout(state, equation) {
    parts.current.textContent = state;
    parts.equation.textContent = equation;
  }
  function modes(label) {
    const group = ui.element(parts.scene, 'div', 'representation-actions');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    parts.scene.insertBefore(group, frame);
    return group;
  }
  function animate(initial, draw, settled) {
    let shown = initial, pending = 0;
    const snap = to => { cancelAnimationFrame(pending); pending = 0; shown = to; draw(to); };
    return {
      snap,
      get busy() { return Boolean(pending); },
      move(to) {
        cancelAnimationFrame(pending);
        const from = shown, start = performance.now();
        if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { snap(to); return; }
        function tick(now) {
          const t = ui.clamp((now - start) / 260, 0, 1);
          shown = from + (to - from) * (t * t * (3 - 2 * t));
          draw(shown);
          if (t < 1) pending = requestAnimationFrame(tick);
          else { pending = 0; settled(); }
        }
        pending = requestAnimationFrame(tick);
      },
    };
  }
  function reset(run) {
    return () => { ui.interrupt(frame); run(); announce(`Reset. ${committed()}`); };
  }
  // Snapshot the grab offset. The piece or cursor tracks its own anchor, not the finger's edge.
  function drag(handle, anchor, {target, draw, clear, commit, ready, hint, tap, tapLimit, reject, prepare}) {
    const motion = (s, event) => {
      const raw = point(event);
      const p = {x: s.x + raw.x - s.start.x, y: s.y + raw.y - s.start.y};
      return {...p, to: ui.contains(ui.bounds(frame), event.clientX, event.clientY) ? target(p) : null};
    };
    if (tap) handle.addEventListener('click', () => { ui.interrupt(frame); tap(); });
    ui.grip(handle, event => {
      prepare?.();
      return {...anchor(), start: point(event)};
    }, [frame], {
      preview(s, event, moved) {
        const p = moved ? motion(s, event) : null;
        if (p) draw(p);
        ui.redrawTab(handle, parts.describePreview, p?.to != null ? ready(p.to) : hint());
      },
      clear() { clear(); ui.redrawTab(handle, parts.describePreview, ''); },
      finish(s, event, moved) {
        if (!moved) {
          if (!tap || !ui.contains(ui.bounds(handle), event.clientX, event.clientY)) return false;
          const limit = tapLimit?.();
          if (limit) announce(limit);
          return !limit;
        }
        const {to} = motion(s, event);
        if (to != null) commit(to);
        else if (reject) reject();
        return false;
      },
    });
  }
  return {art, line, box, dot, label, bracket, arcs, guide, tab, endpoint, position, place,
    control, modes, animate, announce, readout, reset, drag};
}

const dash = {'stroke-dasharray': '5 4'};
const near = (p, spot, dx, dy) => Math.abs(p.x - spot.x) <= dx && Math.abs(p.y - spot.y) <= dy;
const fraction = (n, d) => `${n}/${d}`;

// A horizontal drag changes at most one authored interval. An overshoot is not a step.
function adjacent(p, at, step, y, k, max, depth) {
  if (p.y < y - 25 || p.y > y + depth) return null;
  for (const next of [k - 1, k + 1]) {
    if (next >= 0 && next <= max && Math.abs(p.x - at(next)) <= step * .46) return next;
  }
  return null;
}

function jumpTrack(ui, parts, tracks, extent, meters = false) {
  const c = canvas(ui, parts, 121);
  const rail = 64, unit = width / extent;
  const handle = c.endpoint('Drag the marked point by one space', rail, 29);
  let mode = 0, count = 0, feedback = '';
  const config = () => tracks[mode];
  const at = k => left + unit * k / config().d;
  const name = k => `${fraction(k, config().d)}${meters ? ' m' : ''}`;
  const unitName = () => meters ? 'quarter-meter' : {1: 'whole unit', 4: 'quarter unit', 6: 'sixth unit'}[config().d];
  const whole = meters ? 'one meter' : 'one whole';
  function describe(k) {
    const {d, max} = config();
    if (!k) return `Start at 0. Each space is ${name(1)}${meters ? '' : ' of a unit'}.`;
    if (k % d === 0) return `At ${name(k)}: exactly ${k / d} whole ${meters ? 'meter' : 'unit'}${k === d ? '' : 's'} from 0.`;
    if (k > d) return `The fifth ${meters ? 'piece' : 'jump'} is the same length as the first four: ${name(1)}. It ends one ${unitName()} past ${whole}.`;
    if (2 * k === d) return `At ${name(k)}: halfway from 0 to ${whole}.`;
    const object = meters ? 'piece' : 'jump';
    const route = k === 1 ? `One ${object} reaches` : `${k} ${object}s of ${name(1)} reach`;
    return `${route} ${name(k)}${k === max ? ', the end of this track' : ''}.`;
  }
  function draw(shown, labelAt = count) {
    c.art.replaceChildren();
    const {d, max} = config();
    c.label((left + at(d)) / 2, 21, meters ? 'One meter' : 'One whole unit');
    c.bracket(left, at(d), 29);
    // Keep the entire scale in both modes; only the authored ticks and allowed
    // endpoint change. Four quarter jumps still land at the visible 1.
    c.line(left, rail, at(max), rail);
    if (tracks.length > 1) c.line(at(max), rail, right, rail, {stroke: boundary, ...dash});
    if (meters) {
      c.box(left, rail - 26, at(max) - left, 26, {stroke: boundary, ...dash});
      for (let i = 0; i < shown; i++) c.box(at(i), rail - 26, unit / d * Math.min(1, shown - i), 26,
        {fill: filled, 'data-quarter-meter': ''});
    }
    for (let i = 0; i <= max; i++) {
      const isWhole = i % d === 0;
      c.line(at(i), rail - (isWhole ? 14 : 5), at(i), rail + 8, {'stroke-width': isWhole ? 2.5 : 1.5});
      if (isWhole || i === max) c.label(at(i), 87, isWhole ? `${i / d}${meters && i ? ' m' : ''}` : name(i));
    }
    c.dot(left, rail, 3);
    const y = meters ? rail - 13 : c.arcs(at, shown, rail);
    c.dot(at(shown), y, 6, {fill: action, stroke: paper, 'stroke-width': 1.5, 'data-endpoint': ''});
    c.label(at(labelAt), 110, labelAt === max && max % d ? 'End' : labelAt ? name(labelAt) : 'Start');
    c.position(handle, at(shown));
  }
  const motion = c.animate(0, draw, syncReset);
  function syncReset() { parts.setResetAvailable?.(mode !== 0 || count !== 0 || motion.busy || Boolean(feedback)); }
  const trackChoices = tracks.length > 1 ? c.modes('Choose a jump size') : null;
  const choices = tracks.length > 1 ? tracks.map(({title}, i) => c.control('track', title, () => {
    if (mode === i) return;
    mode = i; count = 0; feedback = ''; motion.snap(0); render(); c.announce();
  }, trackChoices)) : [];
  function render() {
    const {d, max} = config();
    const equals = count && count % d === 0 ? ` = ${count / d}${meters ? ' m' : ''}` :
      count > d ? ` = 1 ${fraction(count - d, d)}${meters ? ' m' : ''}` : '';
    c.readout(`${describe(count)}${feedback ? ` ${feedback}` : ''}`, `${count} × (${name(1)}) = ${name(count)}${equals}`);
    back.textContent = meters ? 'Remove one quarter-meter' : `Jump back one ${unitName()}`;
    forward.textContent = meters ? 'Add one quarter-meter' : `Jump forward one ${unitName()}`;
    back.disabled = count === 0;
    forward.disabled = count === max;
    choices.forEach((node, i) => node.setAttribute('aria-pressed', String(mode === i)));
    syncReset();
  }
  function set(next, direct = false) {
    if (next < 0 || next > config().max) return;
    count = next; feedback = '';
    if (direct) motion.snap(next);
    else motion.move(next);
    render(); c.announce();
  }
  const back = c.control('back', '', () => set(count - 1));
  const forward = c.control('forward', '', () => set(count + 1));
  c.drag(handle, () => ({x: at(count), y: rail}), {
    prepare: () => { motion.snap(count); syncReset(); },
    target: p => adjacent(p, at, unit / config().d, rail, count, config().max, 30),
    draw: p => draw(ui.clamp((p.x - left) / (unit / config().d), Math.max(0, count - 1), Math.min(count + 1, config().max)), p.to ?? count),
    clear: () => draw(count), commit: n => set(n, true), tap: () => set(count + 1),
    tapLimit: () => count === config().max ? 'The point is at the last mark.' : null,
    ready: k => `Release at ${name(k)}.`, hint: () => 'Move to a neighboring tick.',
    reject() { feedback = 'The point stayed put. Move one tick at a time.'; render(); c.announce(); },
  });
  motion.snap(0);
  render();
  return c.reset(() => { mode = 0; count = 0; feedback = ''; motion.snap(0); render(); });
}

function sheet(ui, parts) {
  const c = canvas(ui, parts, 367);
  const size = 68, x0 = 58, seatY = 105, stageY = 264, offset = 39;
  const handles = [...'ABC'].map(id => c.tab(`Drag square ${id}, or tap to count it`, id));
  let seated = [true, true, true], selected = [true, false, false], feedback = '';
  const spot = (i, inSheet) => ({x: x0 + (i + .5) * size, y: (inSheet ? seatY : stageY) - offset});
  const shown = [seatY, seatY, seatY];
  const motions = shown.map((_, i) => c.animate(seatY, y => { shown[i] = y; draw(); }, syncReset));
  const pickActions = c.modes('Count any of the three equal shares');
  function syncReset() {
    parts.setResetAvailable?.(seated.some(on => !on) || !selected[0] || selected[1] || selected[2] ||
      motions.some(motion => motion.busy) || Boolean(feedback));
  }
  function draw(moving = null) {
    c.art.replaceChildren();
    c.label(160, 24, 'Whole sheet · 6 cm wide');
    c.label(160, 195, '2 cm high · 12 cm²');
    c.label(160, 355, 'Parking seats');
    // The two rows are distinct: solid whole outline, separate dashed parking seats.
    for (let i = 0; i < 3; i++) {
      const x = x0 + i * size;
      c.box(x, seatY, size, size, {stroke: boundary, ...dash});
      c.box(x, stageY, size, size, {stroke: boundary, ...dash});
      const landing = spot(i, !seated[i]);
      c.dot(landing.x, landing.y, 9, {fill: paper, stroke: action, ...dash});
      c.guide(landing.x, landing.y + 10, landing.y + offset);
    }
    c.box(x0, seatY, 3 * size, size, {'stroke-width': 2});
    // The active piece goes on top without changing the size of its square.
    const order = [0, 1, 2].filter(i => moving?.i !== i);
    if (moving) order.push(moving.i);
    for (const i of order) {
      const pos = moving?.i === i ? moving : {x: spot(i, seated[i]).x, y: shown[i] - offset};
      const y = pos.y + offset;
      c.box(pos.x - size / 2, y, size, size, {
        fill: selected[i] ? filled : paper, 'stroke-width': selected[i] ? 3 : 1.5, 'data-square': letters[i],
      });
      c.label(pos.x, y + 30, `${letters[i]}${selected[i] ? ' ✓' : ''}`);
      c.label(pos.x, y + 51, '4 cm²');
      c.place(handles[i], pos.x, pos.y);
      c.line(pos.x, pos.y + 22, pos.x, y, {stroke: boundary});
    }
  }
  function render() {
    draw();
    const picked = selected.flatMap((on, i) => on ? [letters[i]] : []);
    const staged = seated.flatMap((on, i) => on ? [] : [letters[i]]);
    c.readout(`${staged.length ? `Set aside: ${staged.join(', ')}.` : 'A, B and C fit edge to edge.'} ` +
      `${picked.length ? `Counted: ${picked.join(', ')}.` : 'No squares counted.'} The whole sheet is still 12 cm².${feedback ? ` ${feedback}` : ''}`,
    `${picked.length} × 4 cm² = ${4 * picked.length} cm² = ${picked.length}/3 of the sheet`);
    moves.forEach((node, i) => { node.textContent = `${seated[i] ? 'Set aside' : 'Seat'} square ${letters[i]}`; });
    picks.forEach((node, i) => node.setAttribute('aria-pressed', String(selected[i])));
    reassemble.disabled = seated.every(Boolean);
    syncReset();
  }
  function move(i, to, direct = false) {
    seated[i] = to; feedback = '';
    motions[i][direct ? 'snap' : 'move'](to ? seatY : stageY);
    render(); c.announce();
  }
  function pick(i) { selected[i] = !selected[i]; feedback = ''; render(); c.announce(); }
  const moves = handles.map((_, i) => c.control('seat-square', '', () => move(i, !seated[i])));
  const picks = handles.map((_, i) => c.control('count-square', `Count ${letters[i]}`, () => pick(i), pickActions));
  const reassemble = c.control('reassemble', 'Fit all three in the sheet', () => {
    seated.fill(true); feedback = ''; motions.forEach(m => m.move(seatY)); render(); c.announce();
  });
  handles.forEach((handle, i) => c.drag(handle, () => spot(i, seated[i]), {
    prepare: () => { motions[i].snap(seated[i] ? seatY : stageY); syncReset(); },
    target: p => near(p, spot(i, !seated[i]), 23, 37) || near(p, {...spot(i, !seated[i]), y: spot(i, !seated[i]).y + offset + size / 2}, 23, 30) ? !seated[i] : null,
    draw: p => draw({i, ...(p.to != null ? spot(i, p.to) : p)}), clear: draw,
    commit: to => move(i, to, true), tap: () => pick(i),
    reject() { feedback = `Square ${letters[i]} did not reach its matching seat.`; render(); c.announce(); },
    ready: to => `Release to ${to ? 'seat' : 'set aside'} square ${letters[i]}.`,
    hint: () => `Move ${letters[i]} ${seated[i] ? 'down to its dashed parking seat' : 'up into its place in the sheet'}.`,
  }));
  function start() {
    seated.fill(true); selected = [true, false, false]; feedback = '';
    motions.forEach(motion => motion.snap(seatY)); render();
  }
  start();
  return c.reset(start);
}

function strip(c, y, divisions, endpoint, original = divisions) {
  c.box(left, y, width, 27, {fill: paper});
  if (endpoint > left) c.box(left, y, endpoint - left, 27, {fill: filled, 'data-shaded': ''});
  for (let i = 1; i < divisions; i++) {
    const x = left + width * i / divisions;
    const old = (i * original) % divisions === 0;
    c.line(x, y, x, y + 27, old ? {'stroke-width': 2} : {stroke: action, 'stroke-dasharray': '3 2'});
  }
}

function splitThirds(ui, parts) {
  const modes = ui.element(parts.scene, 'div', 'representation-actions representation-shade-modes');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'Choose the shaded length');
  const c = canvas(ui, parts, 127);
  const y = 54, height = 31, third = width / 3;
  c.box(left, y, width, height, {fill: paper});
  const shade = c.box(left, y, 0, height, {fill: filled, 'data-shaded': ''});
  for (const i of [1, 2]) c.line(left + i * third, y, left + i * third, y + height, {'stroke-width': 2});
  const cuts = ui.svg(c.art, 'g', {'data-halfway-cuts': ''});
  for (const i of [.5, 1.5, 2.5]) {
    const x = left + i * third;
    ui.svg(cuts, 'line', {x1: x, x2: x, y1: y, y2: y + height, stroke: action,
      'stroke-width': 2, 'stroke-dasharray': '4 2'});
  }
  const guide = c.guide(left, 33, 100);
  const point = c.dot(left, y + height, 3.5);
  const name = c.label(left, 26, '');
  c.label(left, 115, '0');
  c.label(right, 115, '1');
  let split = false, selected = 2, motion;
  const choices = [1, 2].map(n => {
    const node = ui.button(modes, 'shade', n === 1 ? 'Shade one third' : 'Shade two thirds');
    node.addEventListener('click', () => {
      if (selected === n) return;
      selected = n; render(); c.announce();
    });
    return node;
  });
  const divide = c.control('split-all', 'Split each third in two', () => setSplit(true));
  const rejoin = c.control('merge-cuts', 'Rejoin each pair of sixths', () => setSplit(false));
  const syncReset = () => parts.setResetAvailable?.(split || selected !== 2 || Boolean(motion));
  function render() {
    motion?.cancel();
    motion = null;
    syncReset();
    const endpoint = left + selected * third;
    shade.setAttribute('width', endpoint - left);
    ui.setAttributes(guide, {x1: endpoint, x2: endpoint});
    point.setAttribute('cx', endpoint);
    name.setAttribute('x', endpoint);
    name.textContent = split ? `${selected * 2}/6` : `${selected}/3`;
    cuts.setAttribute('opacity', Number(split));
    divide.disabled = split;
    rejoin.disabled = !split;
    choices.forEach((node, i) => node.setAttribute('aria-pressed', String(i + 1 === selected)));
    c.readout(split ? `Three halfway marks make six equal parts. ${selected * 2} are shaded; the endpoint did not move.` :
      `${selected} of 3 equal parts are shaded. The whole strip runs from 0 to 1.`,
    split ? `${selected}/3 = ${selected * 2}/6` : `${selected}/3`);
  }
  function setSplit(next) {
    if (split === next) return;
    split = next;
    render();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const pending = motion = cuts.animate([{opacity: Number(!split)}, {opacity: Number(split)}], {duration: 220});
      syncReset();
      pending.onfinish = () => {
        if (motion !== pending) return;
        motion = null;
        syncReset();
      };
    }
    if (!split) parts.current.textContent = 'Each pair of sixths is one third again. The endpoint did not move.';
    c.announce();
  }
  render();
  return c.reset(() => { split = false; selected = 2; render(); });
}

function refineMeter(ui, parts) {
  const c = canvas(ui, parts, 126);
  const levels = [3, 6, 12], endpoint = left + width * 2 / 3, y = 55;
  let level = 0;
  strip(c, y, 3, endpoint);
  const cuts = [6, 12].map(d => Array.from({length: d / 2}, (_, i) => {
    const x = left + width * (2 * i + 1) / d;
    return c.line(x, y, x, y, {stroke: action, 'stroke-width': 2,
      'stroke-dasharray': d === 6 ? '5 3' : '2 3', 'data-meter-cut': d});
  }));
  c.guide(endpoint, 33, 102);
  c.dot(endpoint, y + 27, 4, {fill: action});
  c.label(left, 111, '0');
  c.label(right, 111, '1 m');
  const name = c.label(endpoint, 25, '');
  const motion = c.animate(0, shown => cuts.forEach((lines, i) => lines.forEach(cut => {
    const progress = ui.clamp(shown - i, 0, 1);
    cut.setAttribute('y2', y + 27 * progress);
    cut.setAttribute('visibility', progress ? 'visible' : 'hidden');
  })), syncReset);
  function syncReset() { parts.setResetAvailable?.(level !== 0 || motion.busy); }
  function render(inverse = false) {
    const d = levels[level], n = 2 * d / 3;
    name.textContent = `${n}/${d} m`;
    c.readout(!level && !inverse ? 'Two thirds of this one-meter strip are shaded.' :
      `${n} of ${d} equal parts are shaded. ${inverse ? 'Each pair is joined again' : 'Every old part, even an unshaded one, splits in two'}. The shaded end stays put.`,
    levels.slice(0, level + 1).map(denominator => `${2 * denominator / 3}/${denominator} m`).join(' = '));
    divide.disabled = level === 2;
    divide.textContent = level === 2 ? 'The meter is in twelfths' : level ? 'Split each sixth in two' : 'Split each third in two';
    rejoin.disabled = level === 0;
    rejoin.textContent = level === 2 ? 'Rejoin each pair of twelfths' : 'Rejoin each pair of sixths';
    syncReset();
  }
  function step(delta) { level += delta; motion.move(level); render(delta < 0); c.announce(); }
  const divide = c.control('split-all', '', () => step(1));
  const rejoin = c.control('merge-cuts', '', () => step(-1));
  motion.snap(0);
  render();
  return c.reset(() => { level = 0; motion.snap(0); render(); });
}

function compareTraces(ui, parts, presets, benchmark = false) {
  const rows = [60, 200], scaleLabelY = 146;
  const c = canvas(ui, parts, 270);
  const handles = ['Top', 'Bottom'].map((row, i) => c.endpoint(`Drag the ${row.toLowerCase()} point one part at a time`, rows[i]));
  let mode = 0, counts = [0, 0], half = false, sixths = false, feedback = '';
  const shown = [0, 0];
  const motions = shown.map((_, i) => c.animate(0, value => { shown[i] = value; draw(); }, syncReset));
  function syncReset() {
    parts.setResetAvailable?.(mode !== 0 || counts.some(Boolean) || half || sixths || motions.some(m => m.busy) || Boolean(feedback));
  }
  const pair = () => presets[mode].pair;
  const at = (i, k) => left + width * k / pair()[i][0];
  const name = (i, k) => fraction(k, pair()[i][0]);
  const done = () => pair().every(([, end], i) => counts[i] === end);
  function draw(positions = shown) {
    c.art.replaceChildren();
    for (const x of [left, right]) {
      c.line(x, rows[0], x, scaleLabelY - 15, {stroke: boundary});
      c.line(x, scaleLabelY + 5, x, rows[1] + 28, {stroke: boundary});
    }
    pair().forEach(([d, end], i) => {
      const y = rows[i], x = at(i, positions[i]), target = at(i, end);
      c.label(160, y - 32, `${i ? 'Bottom' : 'Top'} · ${d === 8 ? 'eighths' : d === 3 ? 'thirds' : 'fourths'}`);
      strip(c, y, i === 1 && sixths ? 6 : d, x, d);
      const jumpY = c.arcs(k => at(i, k), positions[i], y);
      c.bracket(left, x, y + 37);
      c.guide(target, y - 6, y + 43);
      c.label(target, y + 58, `${name(i, end)}${benchmark ? ' m' : ''}`);
      c.dot(x, jumpY, 6, {fill: action, stroke: paper, 'stroke-width': 1.5, 'data-trace-endpoint': i});
      c.position(handles[i], x);
    });
    if (half) {
      const mid = left + width / 2;
      c.guide(mid, rows[0] - 5, scaleLabelY - 15);
      c.guide(mid, rows[1] - 25, rows[1] + 38);
      c.label(mid, scaleLabelY, '1/2 m');
    }
    c.label(left, scaleLabelY, '0');
    c.label(right, scaleLabelY, benchmark ? '1 m' : '1');
  }
  function render() {
    draw();
    const endText = done() ? (benchmark ? 'The top length falls short of half a meter; the bottom reaches beyond it.' : presets[mode].why) :
      'Trace to the dashed mark on each strip. Both strips have the same whole.';
    const overlay = benchmark ? (half ? ' The half-meter guide lines up with 4/8 on top.' : '') +
      (sixths ? ' The bottom is marked in sixths; each step still measures 1/3 m, or 2/6 m.' : '') : '';
    c.readout(`${endText}${overlay}${feedback ? ` ${feedback}` : ''}`,
      done() ? (benchmark ? `3/8 m < 4/8 m = 1/2 m${sixths ? ' = 3/6 m < 4/6 m = 2/3 m' : ' < 2/3 m'}` : presets[mode].result) :
        pair().map(([, end], i) => {
          const unit = benchmark ? ' m' : '';
          return `${i ? 'Bottom' : 'Top'} strip reaches ${name(i, counts[i])}${unit}. Its target is ${name(i, end)}${unit}.`;
        }).join(' '));
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(mode === i)));
    steps.forEach(({back, forward}, i) => {
      const row = i ? 'Bottom' : 'Top';
      const unit = `${name(i, 1)}${benchmark ? ' m' : ''}`;
      back.textContent = `${row}: back ${unit}`;
      forward.textContent = `${row}: trace ${unit}`;
      back.disabled = counts[i] === 0;
      forward.disabled = counts[i] === pair()[i][1];
    });
    syncReset();
    if (benchmark) {
      halfButton.setAttribute('aria-pressed', String(half));
      sixthButton.setAttribute('aria-pressed', String(sixths));
    }
  }
  const modes = c.modes(benchmark ? 'Choose reference marks' : 'Choose what stays the same');
  const choices = presets.length > 1 ? presets.map(({title}, i) => c.control('compare-preset', title, () => {
    if (mode === i) return;
    mode = i; counts = [0, 0]; feedback = '';
    motions.forEach(m => m.snap(0)); render(); c.announce();
  }, modes)) : [];
  const halfButton = benchmark && c.control('half-guide', 'Half-meter guide', () => { half = !half; render(); c.announce(); }, modes);
  const sixthButton = benchmark && c.control('sixth-marks', 'Sixth marks on bottom', () => { sixths = !sixths; render(); c.announce(); }, modes);
  function set(i, n, direct = false) {
    if (n < 0 || n > pair()[i][1]) return;
    counts[i] = n; feedback = '';
    motions[i][direct ? 'snap' : 'move'](n); render(); c.announce();
  }
  const steps = handles.map((handle, i) => {
    const row = i ? 'bottom' : 'top';
    const back = c.control('trace-back', '', () => set(i, counts[i] - 1));
    const forward = c.control('trace-forward', '', () => set(i, counts[i] + 1));
    c.drag(handle, () => ({x: at(i, counts[i]), y: rows[i]}), {
      prepare: () => { motions.forEach((m, j) => m.snap(counts[j])); syncReset(); },
      target: p => adjacent(p, k => at(i, k), width / pair()[i][0], rows[i], counts[i], pair()[i][1], 27),
      draw: p => draw(counts.map((n, j) => i !== j ? n :
        ui.clamp((p.x - left) / (width / pair()[i][0]), Math.max(0, n - 1), Math.min(pair()[i][1], n + 1)))),
      clear: draw, commit: n => set(i, n, true), ready: n => `Release at ${name(i, n)} on the ${row} strip.`,
      hint: () => 'Trace one equal part toward the dashed target, or back toward zero.',
      reject() { feedback = 'The point stayed put. Drag to a neighboring tick within its target.'; render(); c.announce(); },
    });
    return {back, forward};
  });
  render();
  return c.reset(() => {
    mode = 0; counts = [0, 0]; half = false; sixths = false; feedback = '';
    motions.forEach(m => m.snap(0)); render();
  });
}

function changingRibbon(ui, parts) {
  const c = canvas(ui, parts, 253);
  const x = cm => left + width * cm / 6;
  const handle = c.endpoint('Drag the marked ribbon end to 4 cm or 6 cm', 197);
  let length = 4, feedback = '';
  const motion = c.animate(4, draw, syncReset);
  function syncReset() { parts.setResetAvailable?.(length !== 4 || motion.busy || Boolean(feedback)); }
  function draw(shown = length) {
    c.art.replaceChildren();
    const y = 119;
    c.line(left, y, right, y);
    for (let cm = 0; cm <= 6; cm++) {
      c.line(x(cm), y - 5, x(cm), y + 5);
      c.label(x(cm), 106, `${cm}${cm === 6 ? ' cm' : ''}`);
    }
    [6, shown].forEach((end, i) => {
      const row = i ? 184 : 31;
      c.box(left, row, x(end) - left, 27, {fill: paper});
      c.box(left, row, x(end / 2) - left, 27, {fill: filled, 'data-shaded': ''});
      c.guide(x(end / 2), row - 11, row + 34);
      c.bracket(left, x(end / 2), row + 36, Number.isInteger(end) ? `${end / 2} cm` : '');
    });
    c.guide(x(4), 124, 181);
    c.guide(x(6), 124, 181);
    c.dot(x(shown), 197, 6, {fill: action, stroke: paper, 'stroke-width': 1.5, 'data-ribbon-end': ''});
    c.position(handle, x(shown));
  }
  function render() {
    c.readout(`The top whole is 6 cm; its half is 3 cm. The bottom whole is ${length} cm; its half is ${length / 2} cm. ` +
      (length === 6 ? 'Same whole, same half-length.' : 'Same fraction, different lengths.') + (feedback ? ` ${feedback}` : ''),
    `Top: 1/2 of 6 cm = 3 cm. Bottom: 1/2 of ${length} cm = ${length / 2} cm.`);
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(length === 4 + i * 2)));
    syncReset();
  }
  function set(n, direct = false) { length = n; feedback = ''; motion[direct ? 'snap' : 'move'](n); render(); c.announce(); }
  const modes = c.modes('Choose the whole length of the lower ribbon');
  const choices = [4, 6].map(n => c.control(n === 4 ? 'shorter' : 'longer', `Lower ribbon: ${n} cm`, () => set(n), modes));
  c.drag(handle, () => ({x: x(length), y: 197}), {
    prepare: () => { motion.snap(length); syncReset(); },
    target: p => [4, 6].find(n => near(p, {x: x(n), y: 197}, 23, 30)) ?? null,
    draw: p => draw(ui.clamp((p.x - left) * 6 / width, 4, 6)), clear: draw, commit: n => set(n, true),
    ready: n => `Release at ${n} cm. Its half ends at ${n / 2} cm.`,
    hint: () => 'Slide the marked ribbon end toward 4 cm or 6 cm.',
    reject() { feedback = 'The end returned to its last mark. Choose 4 cm or 6 cm.'; render(); c.announce(); },
  });
  motion.snap(4);
  render();
  return c.reset(() => { length = 4; feedback = ''; motion.snap(4); render(); });
}

function joinEighths(ui, parts) {
  const c = canvas(ui, parts, 180);
  const step = width / 8, dockY = 54, stageY = 146, h = 27;
  const home = {x: left + step, y: stageY}, dock = {x: left + 4 * step, y: dockY};
  const handle = c.endpoint('Drag the two-eighths strip', stageY, 26, 2 * step);
  let joined = false, feedback = '';
  strip(c, dockY - h / 2, 8, left);
  c.box(left, dockY - h / 2, 3 * step, h, {fill: filled, 'data-eighths': 3});
  for (let i = 1; i < 3; i++) c.line(left + i * step, dockY - h / 2, left + i * step, dockY + h / 2);
  c.box(dock.x - step, dockY - h / 2, 2 * step, h, {stroke: action, ...dash});
  c.box(home.x - step, home.y - h / 2, 2 * step, h, {stroke: action, ...dash});
  c.label(left, 91, '0'); c.label(right, 91, '1 m');
  c.label(160, 116, 'Set-aside space');
  c.label(left + 1.5 * step, 32, '3/8 m');
  const moving = ui.svg(c.art, 'g', {'data-eighths-strip': ''});
  ui.svg(moving, 'rect', {x: -step, y: -h / 2, width: 2 * step, height: h,
    fill: paper, stroke: action, 'stroke-width': 2.5, 'data-eighths': 2});
  ui.svg(moving, 'line', {x1: 0, y1: -h / 2, x2: 0, y2: h / 2, stroke: boundary});
  ui.svgLabel(moving, 0, -22, '2/8 m');
  function draw(pos) {
    moving.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
    handle.setAttribute('transform', `translate(${pos.x} ${pos.y - stageY})`);
  }
  const motion = c.animate(0, t => draw({x: home.x + (dock.x - home.x) * t, y: home.y + (dock.y - home.y) * t}), syncReset);
  function syncReset() { parts.setResetAvailable?.(joined || motion.busy || Boolean(feedback)); }
  function set(next, direct = false) { joined = next; feedback = ''; motion[direct ? 'snap' : 'move'](Number(next)); render(); c.announce(); }
  const join = c.control('join', 'Join the 2/8 m strip', () => set(true));
  const separate = c.control('separate', 'Set aside the 2/8 m strip', () => set(false));
  function render() {
    const state = joined ? 'The 2/8 m strip starts where the 3/8 m strip ends, with no gap or overlap.' :
      'The 3/8 m strip starts at zero. The 2/8 m strip is set aside.';
    c.readout(`${state}${feedback ? ` ${feedback}` : ''}`,
      joined ? '3/8 m + 2/8 m = 5/8 m' : 'On the guide: 3/8 m. Set aside: 2/8 m.');
    join.disabled = joined;
    separate.disabled = !joined;
    syncReset();
  }
  c.drag(handle, () => joined ? dock : home, {
    prepare: () => { motion.snap(Number(joined)); syncReset(); },
    target: p => near(p, joined ? home : dock, step * .47, 23) ? joined ? home : dock : null,
    draw: p => draw(p.to ?? {x: ui.clamp(p.x, step + 2, 318 - step), y: ui.clamp(p.y, 38, 163)}),
    clear: () => draw(joined ? dock : home), commit: () => set(!joined, true),
    ready: () => joined ? 'Release to set aside the 2/8 m strip.' : 'Release to join with no gap or overlap.',
    hint: () => joined ? 'Move the strip to the set-aside space.' : 'Meet the right edge of the shaded strip.',
    reject() {
      feedback = joined ? 'The strip returned to the guide. Set it aside in the outlined space.' :
        'The strip stayed separate. Its left edge must meet the end of 3/8 m exactly.';
      render(); c.announce();
    },
  });
  motion.snap(0);
  render();
  return c.reset(() => { joined = false; feedback = ''; motion.snap(0); render(); });
}

function exchange(ui, parts) {
  const c = canvas(ui, parts, 221);
  const step = width / 9, at = i => left + step * i;
  const rail = 46, park = 159, h = 27;
  let open = false, removed = false;
  c.label(160, 23, 'One space is 1/4 m');
  for (let i = 0; i < 9; i++) c.box(at(i), rail, step, h, {stroke: boundary, ...dash});
  c.label(left, 98, '0'); c.label(at(4), 98, '1 m'); c.label(at(8), 98, '2 m');
  c.label(at(3.5), 207, 'Set-aside space for A–G');
  c.box(left, park, 7 * step, h, {stroke: boundary, ...dash});
  function squares(layer, start, end) {
    for (let i = start; i < end; i++) {
      ui.svg(layer, 'rect', {x: at(i), y: rail, width: step, height: h, fill: filled, stroke: ink,
        'data-quarter': letters[i]});
      ui.svgLabel(layer, at(i + .5), rail + 19, letters[i]);
    }
  }
  const moving = ui.svg(c.art, 'g', {'data-cut-tape': ''});
  squares(moving, 0, 7);
  ui.svg(moving, 'rect', {x: left, y: rail - 3, width: 4 * step, height: h + 6, fill: 'none', stroke: ink, 'stroke-width': 3});
  squares(c.art, 7, 9);
  const bundle = c.box(at(4), rail - 3, 4 * step, h + 6, {'stroke-width': 3, 'data-meter-bundle': ''});
  const cut = c.line(at(7), rail - 7, at(7), rail + h + 6, {stroke: action, 'stroke-width': 3, ...dash});
  const remainder = c.label(at(8), 140, '2/4 m');
  const remainderBracket = ui.svg(c.art, 'path', {d: `M ${at(7)} 115 v 7 H ${at(9)} v -7`, fill: 'none', stroke: action, 'stroke-width': 2});
  const band = c.animate(0, t => bundle.setAttribute('opacity', 1 - t), syncReset);
  const slide = c.animate(0, t => moving.setAttribute('transform', `translate(0 ${(park - rail) * t})`), syncReset);
  function syncReset() { parts.setResetAvailable?.(open || removed || band.busy || slide.busy); }
  const exchangeButton = c.control('exchange-meter', '', () => {
    open = !open; band.move(Number(open)); render(); c.announce();
  });
  const remove = c.control('remove-tape', 'Cut and set aside A–G', () => move(true));
  const restore = c.control('return-tape', 'Restore A–G', () => move(false));
  function render(restoring = false) {
    c.readout(removed ? 'H and I stay in their original seats. Their span is 2/4 m. Restore A–G before bundling E–H again.' :
      open ? (restoring ? 'A–G rejoin H and I. All nine quarters are back.' :
        'E–H are now four quarters. The tape still ends in the same place; you can cut between G and H.') :
      'A–D and E–H are each one bundled meter. Open E–H first so you can cut off one meter and three quarters.',
    removed ? '9/4 m − 7/4 m = 2/4 m = 1/2 m' : restoring ? '7/4 m + 2/4 m = 9/4 m = 2 1/4 m' :
      open ? '2 1/4 m = 1 m + 5/4 m = 9/4 m' : '2 m + 1/4 m = 2 1/4 m');
    exchangeButton.textContent = open ? 'Bundle E–H as one meter' : 'Open E–H into quarters';
    exchangeButton.disabled = removed;
    remove.disabled = !open || removed;
    restore.disabled = !removed;
    cut.setAttribute('visibility', open && !removed ? 'visible' : 'hidden');
    [remainder, remainderBracket].forEach(node => node.setAttribute('visibility', removed ? 'visible' : 'hidden'));
    syncReset();
  }
  function move(next) { removed = next; slide.move(Number(removed)); render(!next); c.announce(); }
  band.snap(0); slide.snap(0); render();
  return c.reset(() => { open = false; removed = false; band.snap(0); slide.snap(0); render(); });
}

function repeatPairs(ui, parts) {
  const c = canvas(ui, parts, 196);
  const step = width / 10, at = i => left + i * step;
  const rail = 42, parkY = 150, h = 25;
  const seat = i => at(2 * i + 1), park = i => 73 + i * 87;
  let count = 0, byMeter = false;
  c.label(160, 22, 'One space is 1/5 m');
  strip(c, rail, 10, left);
  c.label(left, 122, '0'); c.label(at(5), 122, '1 m'); c.label(right, 122, '2 m');
  c.label(160, 192, 'Set-aside pairs · 2/5 m each');
  const target = c.box(left, rail - 2, 2 * step, h + 6, {stroke: action, ...dash});
  const motions = [...'ABC'].map((id, i) => {
    c.box(park(i) - step, parkY, 2 * step, h, {stroke: boundary, ...dash});
    const g = ui.svg(c.art, 'g', {'data-pair-group': id});
    ui.svg(g, 'rect', {x: -step, y: 0, width: 2 * step, height: h, fill: filled, stroke: ink,
      'stroke-width': 2.5, 'data-pair': id});
    ui.svg(g, 'line', {x1: 0, x2: 0, y1: 0, y2: h, stroke: boundary});
    ui.svgLabel(g, -step / 2, 18, id);
    return c.animate(0, t => g.setAttribute('transform', `translate(${park(i) + (seat(i) - park(i)) * t} ${parkY + (rail - parkY) * t})`), syncReset);
  });
  c.guide(at(5), rail - 7, rail + 29);
  const bracket = (a, b) => ui.svg(c.art, 'path', {d: `M ${a} 73 v 7 H ${b} v -7`, stroke: action, fill: 'none', 'stroke-width': 2});
  const peopleBraces = motions.map((_, i) => bracket(at(2 * i), at(2 * i + 2)));
  const meterBraces = [bracket(left, at(5)), bracket(at(5), at(6)), c.label(at(2.5), 100, '1 m'), c.label(at(5.5), 100, '1/5')];
  function syncReset() { parts.setResetAvailable?.(count !== 0 || byMeter || motions.some(m => m.busy)); }
  const grouping = c.modes('Choose how to bracket the finished cord');
  const people = c.control('pair-braces', 'By person', () => showMeter(false), grouping);
  const meter = c.control('meter-braces', 'By meter', () => showMeter(true), grouping);
  const add = c.control('dock-pair', '', () => set(count + 1));
  const remove = c.control('return-pair', '', () => set(count - 1));
  function showMeter(next) { byMeter = next; render(); c.announce(); }
  function render() {
    target.setAttribute('visibility', count < 3 ? 'visible' : 'hidden');
    target.setAttribute('x', at(2 * count));
    peopleBraces.forEach((brace, i) => brace.setAttribute('visibility', !byMeter && i < count ? 'visible' : 'hidden'));
    meterBraces.forEach(node => node.setAttribute('visibility', byMeter ? 'visible' : 'hidden'));
    c.readout(!count ? 'Each person gets a pair of fifths. Join all three pairs to compare ways to group the cord.' :
      `${count} ${count === 1 ? 'person’s pair' : 'people’s pairs'} joined: ${count * 2} fifth-meter pieces. ` +
      (count === 3 ? `Pair C crosses the 1 m mark. ${byMeter ? 'Five fifths make one meter and one fifth lies past it.' :
        'Each bracket shows one person’s pair. You can regroup by meter without moving a piece.'}` : 'Join all three pairs to compare ways to group them.'),
    `${count} × (2/5 m) = ${2 * count}/5 m${count === 3 ? ' = 1 1/5 m' : ''}`);
    people.setAttribute('aria-pressed', String(!byMeter));
    meter.setAttribute('aria-pressed', String(byMeter));
    people.disabled = count !== 3;
    meter.disabled = count !== 3;
    add.disabled = count === 3;
    remove.disabled = count === 0;
    add.textContent = count < 3 ? `Join pair ${letters[count]}` : 'All three pairs joined';
    remove.textContent = count ? `Set aside pair ${letters[count - 1]}` : 'Set aside the last pair';
    syncReset();
  }
  function set(next) {
    const joining = next > count, i = joining ? count : next;
    count = next; byMeter = false; motions[i].move(Number(joining)); render(); c.announce();
  }
  motions.forEach(m => m.snap(0));
  render();
  return c.reset(() => { count = 0; byMeter = false; motions.forEach(m => m.snap(0)); render(); });
}

export function specifications(ui) {
  return {
    'sheet-thirds-reassembly': {
      title: 'Fit thirds into a sheet',
      instruction: 'How much of the sheet is one square? Choose which squares to count. You can also set a square aside and fit it back without changing the whole sheet guide.',
      setup: parts => sheet(ui, parts),
    },
    'fixed-unit-jump-track-six-spaces': {
      title: 'Jump along sixths',
      instruction: 'How many sixth-unit spaces fill one whole? Use the jump buttons or drag the marked point one space at a time. Count spaces, not marks.',
      setup: parts => jumpTrack(ui, parts, [{d: 6, max: 6}], 5 / 4),
    },
    'fixed-unit-jump-track-past-one': {
      title: 'Jump a quarter past one',
      instruction: 'Where does a fifth quarter jump land? Move one space at a time with the buttons or the marked point. Then go back one space.',
      setup: parts => jumpTrack(ui, parts, [{d: 4, max: 5}], 5 / 4),
    },
    'refine-fraction-strip-opening': {
      title: 'Split each third without changing the shade',
      instruction: 'Will the shaded end move when you split every third?',
      setup: parts => splitThirds(ui, parts),
    },
    'fixed-unit-jump-track-whole-numbers': {
      title: 'Land exactly on a whole',
      instruction: 'When does a fraction land on a whole number? Try whole-unit jumps, then quarters on the same scale. Use the buttons or drag the marked point one space at a time.',
      setup: parts => jumpTrack(ui, parts, [{d: 1, max: 3, title: 'Whole-unit track'}, {d: 4, max: 4, title: 'Quarter-unit track'}], 3),
    },
    'same-whole-two-step-counts': {
      title: 'Compare two lengths from zero',
      instruction: 'Which length reaches farther when the wholes match? Trace both amounts to their dashed marks by using the buttons or dragging the points. Try both choices of parts.',
      setup: parts => compareTraces(ui, parts, [
        {title: 'Same size parts', pair: [[8, 1], [8, 2]], result: '1/8 < 2/8', why: 'The bottom goes farther because it uses more parts of the same size.'},
        {title: 'Same number of parts', pair: [[3, 1], [4, 1]], result: '1/3 > 1/4', why: 'The top goes farther: one third is longer than one fourth of the same whole.'},
      ]),
    },
    'compare-fixed-fraction-of-changing-ribbon': {
      title: 'Keep half while the whole changes',
      instruction: 'Will the shaded halves match if the whole ribbons do not? Choose a length for the lower ribbon or drag its marked end. Watch where its half ends.',
      setup: parts => changingRibbon(ui, parts),
    },
    'refine-fraction-strip-opening-rename-to-compare': {
      title: 'Give the same length three names',
      instruction: 'Can the same length have three names? Split every part in two, even the unshaded parts. Watch the added marks, then rejoin and check the shaded end.',
      setup: parts => refineMeter(ui, parts),
    },
    'compare-to-half-meter': {
      title: 'Trace lengths on either side of half a meter',
      instruction: 'Which length falls short of half a meter? Trace each length to its dashed mark. Show the half-meter guide and add sixth marks to see the halfway tick on the bottom strip.',
      setup: parts => compareTraces(ui, parts, [{pair: [[8, 3], [3, 2]]}], true),
    },
    'fixed-unit-jump-track-opening': {
      title: 'Lay quarter-meters end to end',
      instruction: 'Is the piece past one meter the same length as the first four? Add or remove quarter-meters with the buttons or by dragging the marked point one space.',
      setup: parts => jumpTrack(ui, parts, [{d: 4, max: 5}], 5 / 4, true),
    },
    'dock-two-eighth-strips': {
      title: 'Join two eighth-meter strips',
      instruction: 'How far do the two strips reach when they meet edge to edge? Use Join, or move the 2/8 m strip itself to the end of 3/8 m. Set it aside to undo.',
      setup: parts => joinEighths(ui, parts),
    },
    'open-meter-cut-restore': {
      title: 'Open a meter, cut a length, and put it back',
      instruction: 'What remains when you cut 1 3/4 m from 2 1/4 m? Open the second meter into quarters before cutting. Follow A–G and watch H and I stay put.',
      setup: parts => exchange(ui, parts),
    },
    'repeat-two-fifths-pair': {
      title: 'Join cord for three people',
      instruction: 'Three people need 2/5 m each. How much cord is that? Join their pairs end to end, then bracket the same cord by person or by meter.',
      setup: parts => repeatPairs(ui, parts),
    },
  };
}
