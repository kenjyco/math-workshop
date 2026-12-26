const ink = 'var(--ink)', soft = 'var(--soft)', paper = 'var(--surface)';
const accent = 'var(--action)', muted = 'var(--muted)';
const number = n => n.toLocaleString('en-US');
const count = n => Array.from({length: n}, (_, i) => i);
const halves = ['0', '½', '1', '1½', '2', '2½', '3'];

function board(ui, parts, kind, height, initial) {
  const {frame, art, place, point} = ui.diagram(parts.scene, `length-${kind}`, height);
  art.style.fontFamily = 'var(--sans)';
  let state = initial, render, read, layer = art;
  const controls = [];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const line = (x1, y1, x2, y2, attrs) => ui.svg(layer, 'line', {
    x1, y1, x2, y2, stroke: ink, 'stroke-width': 1.5, ...attrs,
  });
  const box = (x, y, width, h, attrs) => ui.svg(layer, 'rect', {
    x, y, width, height: h, fill: soft, stroke: ink, ...attrs,
  });
  function text(x, y, value, size = 16) {
    const label = ui.svgLabel(layer, x, y, value);
    label.style.fontSize = `${size}px`;
    return label;
  }
  const guide = (x, y1, y2) => line(x, y1, x, y2, {stroke: muted, 'stroke-dasharray': '3 3'});
  function bracket(a, b, y, attrs) {
    return ui.svg(layer, 'path', {d: `M ${a} ${y - 5} v 5 H ${b} v -5`,
      fill: 'none', stroke: accent, 'stroke-width': 2, ...attrs});
  }
  function partition(a, b, y, h, n, attrs) {
    box(a, y, b - a, h, attrs);
    for (let i = 1; i < n; i++) line(a + i * (b - a) / n, y, a + i * (b - a) / n, y + h);
  }
  function group(id, x, y, paint) {
    const parent = layer;
    layer = ui.svg(parent, 'g', {'data-length-object': id, 'data-x': x, 'data-y': y});
    paint();
    layer = parent;
  }
  function draw(s) {
    art.getAnimations?.({subtree: true}).forEach(animation => animation.cancel());
    art.replaceChildren();
    render(s);
  }
  let feedback = '';
  const syncReset = () => parts.setResetAvailable(!same(state, initial) || Boolean(feedback) || Boolean(art.getAnimations?.({subtree: true}).length));
  function commit(next, prefix = '', motion = false) {
    ui.interrupt(frame);
    const animate = motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const before = animate ? new Map([...art.querySelectorAll('[data-length-object]')].map(node => [node.dataset.lengthObject, node.dataset])) : null;
    state = next;
    feedback = '';
    draw(state);
    if (before) for (const node of art.querySelectorAll('[data-length-object]')) {
      const {lengthObject, x, y} = node.dataset;
      const old = before.get(lengthObject);
      if (!old) node.animate([{opacity: 0}, {opacity: 1}], {duration: 180});
      else if (old.x !== x || old.y !== y) node.animate([
        {transform: `translate(${old.x - x}px, ${old.y - y}px)`}, {transform: 'none'},
      ], {duration: 280, easing: 'ease-out'});
    }
    art.getAnimations?.({subtree: true}).forEach(animation => { animation.onfinish = syncReset; });
    refresh(prefix);
  }
  function refresh(prefix = '') {
    const [description, math] = read(state);
    parts.current.textContent = [description, feedback].filter(Boolean).join(' ');
    parts.equation.textContent = math;
    parts.status.textContent = [prefix, parts.current.textContent, math].filter(Boolean).join(' ');
    controls.forEach(update => update(state));
    syncReset();
  }
  function control(name, update, selected) {
    const button = ui.button(parts.actions, 'length-step', typeof name === 'string' ? name : '');
    controls.push(s => {
      if (typeof name === 'function') button.textContent = name(s);
      const next = update(s);
      button.setAttribute('aria-disabled', String(typeof next === 'string' || (!selected && same(next, s))));
      if (selected) button.setAttribute('aria-pressed', String(selected(s)));
    });
    button.addEventListener('click', () => {
      const next = update(state);
      if (typeof next !== 'string' && !same(next, state)) commit(next, '', true);
    });
    return button;
  }
  function step(name, key, delta, min, max, limit) {
    return control(name, s => {
      const next = s[key] + delta;
      return next < min || next > (typeof max === 'function' ? max(s) : max)
        ? limit : {...s, [key]: next};
    });
  }
  function handle(title, cue, position, drop) {
    const tab = ui.dragTab(frame, title, cue);
    const mark = message => ui.redrawTab(tab, parts.describePreview, message);
    const target = ({s, dx, dy}, event) => {
      const p = point(event);
      if (p.x < 0 || p.x > 320 || p.y < 0 || p.y > height) return null;
      return drop(s, p.x - dx, p.y - dy);
    };
    ui.grip(tab, event => {
      const [x, y] = position(state), p = point(event);
      return {s: state, dx: p.x - x, dy: p.y - y};
    }, [frame], {
      preview(origin, event, moved) {
        const next = moved ? target(origin, event) : origin.s;
        draw(next ?? origin.s);
        mark(next ? read(next).join(' ') : 'Outside a landing spot. Nothing will move.');
      },
      clear() { draw(state); mark(''); },
      finish(origin, event, moved) {
        if (moved) {
          const next = target(origin, event);
          if (next) commit(next);
          else { feedback = 'Outside the marked track. Nothing moved.'; refresh(); }
        }
        return false;
      },
    });
    return s => {
      const p = position(s);
      // Shared tab CSS uses grid display, so hide a dormant handle explicitly.
      tab.style.display = p ? '' : 'none';
      if (p) place(tab, ...p);
    };
  }
  function start(paint, describe) {
    render = paint;
    read = describe;
    commit(initial);
    return () => commit(initial, 'Reset.');
  }
  return {line, box, text, guide, bracket, partition, group, control, step, handle, start};
}

// Horizontal tracks snap to a finite set of centers, not to arbitrary lengths.
function stopAt(x, y, trackY, centers, radius = 18, lane = 26) {
  if (Math.abs(y - trackY) > lane) return -1;
  let closest = -1, distance = radius;
  centers.forEach((center, i) => {
    const gap = Math.abs(x - center);
    if (gap <= distance) { closest = i; distance = gap; }
  });
  return closest;
}

function align(ui, parts, books) {
  const names = books ? ['Picture book', 'Dictionary'] : ['Ribbon', 'Cord', 'Shelf'];
  const widths = books ? [201, 136] : [144, 240, 336].map(n => n / 2);
  const fixed = books ? 0 : 1, initial = {offsets: books ? [0, 88] : [40, 0, 80]};
  const x0 = 38, options = books ? [0, 44, 88] : [0, 40, 80];
  const rowPitch = 109;
  const {line, box, text, guide, group, control, handle, start} = board(ui, parts, 'align', 42 + rowPitch * names.length, initial);
  const rowY = i => 43 + rowPitch * i;
  const move = (s, index, offset) => ({offsets: s.offsets.map((v, i) => i === index ? offset : v)});
  const tabs = names.map((name, i) => {
    if (i === fixed) return null;
    const gy = rowY(i) + 53;
    control(`Align ${name.toLowerCase()}`, s => move(s, i, 0));
    control(s => `Slide ${name.toLowerCase()} to offset ${s.offsets[i] === options[1] ? 2 : 1}`,
      s => move(s, i, s.offsets[i] === options[1] ? options[2] : options[1]));
    return handle(`Slide ${name.toLowerCase()} to a start mark`, '↔', s => [x0 + s.offsets[i], gy], (s, x, y) => {
      const k = stopAt(x, y, gy, options.map(offset => x0 + offset), 24);
      return k < 0 ? null : move(s, i, options[k]);
    });
  });
  return start(s => {
    line(x0, 24, x0, rowY(names.length - 1) + 33, {'stroke-width': 3});
    text(x0, 17, 'Ledge', 14);
    names.forEach((name, i) => {
      const x = x0 + s.offsets[i], y = rowY(i), end = x + widths[i];
      guide(x, y - 10, y + 33);
      guide(end, y - 10, y + 33);
      group(name, x, y, () => {
        box(x, y, widths[i], 24, {'data-span': name});
        line(x, y + 24, end, y + 24, {'stroke-width': 3});
        text(x + widths[i] / 2, y + 17, name);
      });
      if (tabs[i]) {
        line(x0, y + 65, x0 + options[2], y + 65, {stroke: muted});
        options.forEach((offset, j) => {
          line(x0 + offset, y + 60, x0 + offset, y + 69);
          if (j) text(x0 + offset, y + 98, j, 12);
        });
        // The tab's stem points back to the moving near end.
        line(x, y + 28, x, y + 42, {stroke: accent, 'stroke-width': 2});
        tabs[i](s);
      }
    });
  }, ({offsets}) => {
    const aligned = names.filter((_, i) => offsets[i] === 0);
    if (books) return offsets[1] === 0
      ? ['Both spines start at the ledge.', 'The picture book is longer along its spine.']
      : [`The dictionary starts ahead of the picture book${offsets[1] === 88 ? ' and its far end sticks out' : ''}.`,
        'Line up the starts before comparing the far ends.'];
    const comparisons = [offsets[0] === 0 && 'Ribbon is shorter than cord.',
      offsets[2] === 0 && 'Cord is shorter than shelf.'].filter(Boolean);
    return [`At the ledge: ${aligned.join(', ')}.${aligned.length < 3 ? ' Only compare strips that start together.' : ''}`,
      [...comparisons, ...(comparisons.length === 2 ? ['So ribbon is shorter than shelf.'] : [])].join(' ')];
  });
}

function tiles(ui, parts) {
  const x0 = 40, u = 48, end = x0 + 5 * u, shift = 2 * u / 9, seam = x0 + 2 * u;
  const edgeTrack = 232;
  const {line, text, box, guide, bracket, group, control, handle, start} = board(ui, parts, 'tiles', 272, {mode: 0, edge: 0});
  const cases = [-1, 0, 1], names = ['Overlap', 'Touch', 'Gap'];
  const setMode = (s, mode) => ({mode, edge: mode === s.mode ? s.edge : 0});
  cases.forEach((mode, i) => control(names[i], s => setMode(s, mode), s => s.mode === mode));
  for (const d of [-1, 1]) control(d < 0 ? 'Previous edge' : 'Next edge', s => {
    if (s.mode !== 0) return 'Touch the tiles before tracing edges.';
    if (s.edge + d < 0 || s.edge + d > 5) return d < 0 ? 'At the starting edge.' : 'At the sixth and final edge.';
    return {...s, edge: s.edge + d};
  });
  const linked = handle('Slide the last three tiles', '↔', s => [seam + 1.5 * u + s.mode * shift, 85], (s, x, y) => {
    const k = stopAt(x, y, 85, cases.map(m => seam + 1.5 * u + m * shift), 20);
    return k < 0 ? null : setMode(s, cases[k]);
  });
  const edges = handle('Trace the edges of the touching tiles', '↔', s => s.mode === 0 ? [x0 + u * s.edge, edgeTrack] : null,
    (s, x, y) => {
      const k = stopAt(x, y, edgeTrack, count(6).map(i => x0 + i * u), 25);
      return k < 0 ? null : {...s, edge: k};
    });
  function hatch(x, y, w, h) {
    box(x, y, w, h, {fill: paper, 'data-hatch': ''});
    // Clip diagonals to the exactly affected interval, without a per-instance SVG ID.
    for (let k = -h + 5; k < w; k += 5) {
      const a = Math.max(0, k), b = Math.min(w, k + h);
      line(x + a, y + h + k - a, x + b, y + h + k - b, {stroke: muted, 'stroke-width': 1});
    }
  }
  return start(s => {
    const dx = s.mode * shift;
    box(x0, 34, 5 * u, 18, {fill: paper});
    text(160, 23, 'Fixed strip');
    guide(x0, 27, 165); guide(end, 27, 165);
    bracket(seam + dx, end + dx, 117, {transform: 'translate(0 234) scale(1 -1)'});
    count(5).forEach(i => {
      const x = x0 + i * u + (i < 2 ? 0 : dx);
      group(`tile-${i}`, x, 122, () => {
        box(x, 122, u, 29, {fill: i < 2 ? paper : soft, 'data-tile': i + 1});
        text(x + u / 2, 142, i + 1);
      });
    });
    if (dx < 0) { hatch(seam + dx, 122, -dx, 29); hatch(end + dx, 34, -dx, 18); }
    if (dx > 0) hatch(seam, 34, dx, 18);
    if (dx === 0) {
      count(6).forEach(i => {
        const x = x0 + i * u;
        line(x, 151, x, 165, i === s.edge ? {stroke: accent, 'stroke-width': 4} : {});
        text(x, 180, i + 1, 14);
      });
      const selected = x0 + s.edge * u;
      // Leave the edge numeral above the stem and the opaque 48 CSS px tab.
      line(selected, 189, selected, edgeTrack - 16, {stroke: accent, 'stroke-width': 2});
      if (s.edge > 0) bracket(x0, selected, 160);
    } else {
      text(160, 187, s.mode < 0 ? 'Double-covered seam; bare end' : 'Bare gap; last tile overshoots', 14);
    }
    linked(s); edges(s);
  }, s => s.mode === 0
    ? [`The tiles touch and cover the strip exactly once. At edge ${s.edge + 1} of 6; ${s.edge} ${s.edge === 1 ? 'interval' : 'intervals'} traced from the start.`,
      '6 edge marks bound 5 tile-widths.']
    : s.mode < 0
      ? ['The seam is covered twice and the far end is bare. All five tiles still have the same width.', 'The row spans five tile-widths minus the overlap.']
      : ['The seam is bare and the last tile reaches past the far end. All five tiles still have the same width.', 'The row spans five tile-widths plus the gap.']);
}

function graduated(b, x, y, unit, n, suffix, attrs) {
  b.box(x - 10, y, n * unit + 20, 31, attrs);
  count(n + 1).forEach(i => {
    b.line(x + i * unit, y, x + i * unit, y + 9);
    b.text(x + i * unit, y + 24, i, 13);
  });
  if (suffix) b.text(x + n * unit / 2, y + 47, suffix, 14);
}

function page(ui, parts) {
  const x0 = 40, u = 20, x = i => x0 + i * u;
  const b = board(ui, parts, 'page', 215, {placed: false, mark: 0});
  const set = (s, placed) => ({placed, mark: s.placed === placed ? s.mark : 0});
  b.control('Place ruler at page zero', s => set(s, true));
  b.control('Remove ruler from page', s => set(s, false));
  for (const d of [-1, 1]) b.control(d < 0 ? 'Previous inch mark' : 'Next inch mark', s => {
    if (!s.placed) return 'Place the ruler at the page first.';
    if (s.mark + d < 0 || s.mark + d > 12) return 'At the end of the ruler scale.';
    return {...s, mark: s.mark + d};
  });
  const cursor = b.handle('Slide the reading cursor to an inch mark', '↔', s => s.placed ? [x(s.mark), 33] : null, (s, xx, y) => {
    const k = stopAt(xx, y, 33, count(13).map(x), 17);
    return k < 0 ? null : {...s, mark: k};
  });
  return b.start(s => {
    b.box(x0, 68, 9 * u, 17, {fill: paper, 'data-page-edge': ''});
    b.line(x(0), 61, x(0), 100, {'stroke-width': 2});
    b.line(x(9), 61, x(9), 100, {'stroke-width': 2});
    b.guide(x(8), 50, 100);

    b.text(270, 79, '8 in est.', 13);
    b.line(x(8), 61, 270, 61, {stroke: muted, 'stroke-dasharray': '3 3'});
    b.box(40, 169, u, u, {'data-benchmark': ''});
    b.text(94, 184, '1 in tile', 14);
    const y = s.placed ? 88 : 126;
    b.group('ruler', x0, y, () => graduated(b, x0, y, u, 12, '', {'data-ruler': ''}));
    if (s.placed) {
      b.line(x(s.mark), 49, x(s.mark), 96, {stroke: accent, 'stroke-width': 2});
    }
    b.text(104, 80, 'Page edge', 14).setAttribute('class', 'representation-clear-label');
    cursor(s);
  }, s => !s.placed ? ['Estimate: 8 inches. The 12-inch ruler is off the page.', 'Line up zero at the page corner before reading.']
    : [`Zero lines up with the near corner. Cursor at ${s.mark} in${s.mark === 9 ? ', right at the far corner' : s.mark < 9 ? ', before the far corner' : ', past the far corner'}.`,
      s.mark === 9 ? '9 in − 8 in = 1 in (longer than estimated).' : 'Trace to the far corner to check the estimate.']);
}

function iterate(ui, parts, {item, unit, total, estimate, stick}) {
  const b = board(ui, parts, 'stick', 175, {used: 0});
  const x = n => 40 + n * 40, last = Math.ceil(total / stick);
  const done = s => Math.min(s.used * stick, total);
  const held = s => Math.max(0, (s.used - 1) * stick);
  const next = s => s.used < last ? {used: s.used + 1} : `At the end of the ${item}. No more length to measure.`;
  b.control(s => !s.used ? 'Place zero at the start' : s.used === last ? 'Whole length measured' : `Move zero to ${done(s)} ${unit}`, next);
  b.step('Undo last placement', 'used', -1, 0, last, 'No placement to undo.');
  return b.start(s => {
    const head = done(s);
    b.box(x(0), 42, x(total) - x(0), 19, {fill: paper, 'data-item': item});
    b.text((x(0) + x(total)) / 2, 26, item === 'room' ? 'Wall to wall' : 'Shelf edge');
    [0, total].forEach(n => b.line(x(n), 34, x(n), 70, {'stroke-width': 3}));
    b.guide(x(estimate), 34, 92);
    b.text(x(estimate), 25, `${estimate} ${unit} est.`, 13);
    count(s.used).forEach(i => {
      const a = i * stick, z = Math.min(a + stick, total);
      b.box(x(a), 43, x(z) - x(a), 17, {fill: soft, 'data-used-span': i + 1});
      b.line(x(z), 57, x(z), 70, {'stroke-width': 2});
      b.text(x(z), 85, `${z}`, 13);
    });
    if (s.used) b.bracket(x(0), x(head), 92, {'data-measured-span': ''});
    const y = s.used ? 96 : 117;
    b.group('stick', x(held(s)), y, () => graduated(b, x(held(s)), y, 40, stick, '', {'data-stick': ''}));
    if (s.used) {
      const local = head - held(s);
      b.line(x(held(s)), 95, x(head), 95, {stroke: accent, 'stroke-width': 4});
      b.line(x(head), 95, x(head), 108, {stroke: accent, 'stroke-width': 3});
      if (local < stick) {
        b.box(x(head), 96, (stick - local) * 40, 28, {fill: 'none', stroke: muted, 'stroke-dasharray': '3 3', 'data-unused': ''});
        b.text((x(head) + x(held(s) + stick)) / 2, 148, 'Not used', 14);
      }
    }
    if (s.used < last) {
      b.guide(x(head), 57, 70);
    }
    b.text(160, 168, `Local stick marks in ${unit}`, 14);
  }, s => {
    const head = done(s);
    if (!s.used) return [`Estimate: ${estimate} ${unit}. The ${stick} ${unit} stick is off the ${item}.`, 'Start with zero at the first guide.'];
    const contribution = head - held(s);
    const measured = stick === 1 ? `${s.used} × 1 m = ${head} m` : s.used === 1 ? '3 ft measured' : '3 ft + 1 ft = 4 ft';
    return [`Placement ${s.used}: start at ${held(s)} ${unit}; use ${contribution} ${unit}${contribution < stick ? ' of this stick, leaving 2 ft beyond the shelf' : ''}.`,
      head === total ? `${measured}. ${estimate} ${unit} − ${total} ${unit} = 1 ${unit} (shorter than estimated).`
        : `${measured}. Carry zero to the ${head} ${unit} mark next.`];
  });
}

function subdivide(ui, parts, inches) {
  const bays = inches ? 4 : 6, factor = inches ? 2 : 10, reach = inches ? 3 : bays;
  const coarse = inches ? 'half-inch' : 'centimeter', fine = inches ? 'quarter-inch' : 'millimeter';
  const x = i => 40 + i * 240 / bays;
  const b = board(ui, parts, 'subdivision', 275, {fine: false, bay: 0});
  b.control(`Use ${coarse} marks`, s => ({...s, fine: false}), s => !s.fine);
  b.control(`Use ${fine} marks`, s => ({...s, fine: true}), s => s.fine);
  b.step('Previous inspection bay', 'bay', -1, 0, bays - 1, 'At the first bay.');
  b.step('Next inspection bay', 'bay', 1, 0, bays - 1, 'At the final bay.');
  const centers = count(bays).map(i => x(i + .5));
  const frameTab = b.handle('Slide the inspection frame to a complete bay', '▣', s => [centers[s.bay], 154], (s, xx, y) => {
    const k = stopAt(xx, y, 154, centers, 34);
    return k < 0 ? null : {...s, bay: k};
  });
  return b.start(s => {
    const labels = count(bays + 1).map(i => inches ? halves[i] : s.fine ? i * factor : i);
    const suffix = inches ? 'in' : s.fine ? 'mm' : 'cm';
    const rows = inches ? ['B', 'E'] : ['Strip'];
    rows.forEach((name, i) => {
      const y = 15 + i * 23;
      b.box(x(0), y, x(reach) - x(0), 17, {'data-strip': name});
      b.text(x(0) + 25, y + 13, name, 13);
    });
    b.guide(x(0), 12, 111); b.guide(x(reach), 12, 111);
    b.box(x(0) - 13, 66, 273, 44, {fill: paper, 'data-scale': ''});
    if (s.fine) b.group('fine-marks', 40, 66, () => count(bays * factor + 1).forEach(i => {
      if (i % factor) b.line(x(i / factor), 66, x(i / factor), 76, {'data-fine-tick': ''});
    }));
    labels.forEach((label, i) => {
      b.line(x(i), 66, x(i), 84, {'data-coarse-tick': ''});
      b.text(x(i), 103, i === bays ? `${label} ${suffix}` : label, 14);
    });
    b.group('bay', x(s.bay), 65, () => {
      b.box(x(s.bay), 65, x(1) - x(0), 20, {fill: 'none', stroke: accent, 'stroke-width': 2.5, 'data-bay': ''});
      b.bracket(x(s.bay), x(s.bay + 1), 117);
      b.line(centers[s.bay], 118, centers[s.bay], 133, {stroke: accent});
    });
    const from = inches ? `${halves[s.bay]}–${halves[s.bay + 1]} in` : `${s.bay}–${s.bay + 1} cm`;
    b.text(160, 197, `Magnified bay ${s.bay + 1}: ${from}`, 15);
    b.partition(40, 280, 207, 28, factor, {'data-magnified': ''});
    count(factor).forEach(i => b.text(40 + (i + .5) * 240 / factor, 226, i + 1, 14));
    b.bracket(40, 280, 244);
    b.text(160, 263, `${factor} equal ${fine} spaces`, 15);
    frameTab(s);
  }, s => [`${s.fine ? fine : coarse} scale. Bay ${s.bay + 1} of ${bays}: one ${coarse} interval contains ${factor} equal ${fine} intervals.`,
    inches ? 'B and E end together: 3 halves = 6 quarters = 1½ in.' : 'Same endpoints: 6 cm = 60 mm.']);
}

function translate(ui, parts) {
  const x = i => 40 + 30 * i;
  const b = board(ui, parts, 'translate', 258, {origin: 2, trace: 'long'});
  const spans = {short: [0, 4, 42], long: [0, 6, 94], tail: [4, 6, 94]};
  b.step('Slide both strips left 1 cm', 'origin', -1, 0, 2, 'The strips are at ruler zero.');
  b.step('Slide both strips right 1 cm', 'origin', 1, 0, 2, 'The starts are at the final stop, 2 cm.');
  [['Trace the short strip', 'short'], ['Trace the long strip', 'long'], ['Trace the extra tail', 'tail']]
    .forEach(([name, trace]) => b.control(name, s => ({...s, trace}), s => s.trace === trace));
  const slider = b.handle('Slide the shared start along the ruler', '↔', s => [x(s.origin), 203], (s, xx, y) => {
    const k = stopAt(xx, y, 203, [x(0), x(1), x(2)], 19);
    return k < 0 ? null : {...s, origin: k};
  });

  return b.start(s => {
    const a = s.origin;
    [a, a + 4, a + 6].forEach((n, i) => b.guide(x(n), [29, 32, 84][i], 131));
    for (const [key, caption, n] of [['short', 'Short strip', 4], ['long', 'Long strip', 6]]) {
      const y = spans[key][2];
      b.group(key, x(a), y, () => {
        b.text(x(a + n / 2), y - 9, caption, 14).setAttribute('class', 'representation-clear-label');
        b.partition(x(a), x(a + n), y, 19, s.trace === key ? n : 1, {'data-strip': key});
        if (key === 'long' && s.trace === 'tail') b.partition(x(a + 4), x(a + 6), 94, 19, 2, {stroke: accent, 'data-tail': ''});
      });
    }
    // Offset the tail bracket vertically so it is distinct from the selected strip trace.
    b.bracket(x(a + 4), x(a + 6), 124, s.trace === 'tail' ? {'data-tail-bracket': ''} : {stroke: muted, 'data-tail-bracket': ''});
    [a, a + 4, a + 6].forEach(n => b.line(x(n), 126, x(n), 137, {stroke: accent, 'stroke-width': 2.5}));
    graduated(b, x(0), 136, 30, 8, '', {'data-ruler': ''});
    [a, a + 4, a + 6].forEach(n => b.line(x(n), 136, x(n), 147, {stroke: accent, 'stroke-width': 3}));
    b.text(268, 190, 'Ruler in cm', 14);
    const [from, to] = spans[s.trace];
    b.group(`trace-${s.trace}`, x(a + from), 243, () => b.bracket(x(a + from), x(a + to), 243, {'data-trace': ''}));
    slider(s);
  }, s => {
    const a = s.origin, [from, to] = spans[s.trace];
    return [`Both strips start at ${a} cm. Short end: ${a + 4} cm. Long end: ${a + 6} cm. Tracing the ${s.trace === 'tail' ? 'extra tail' : `${s.trace} strip`} from ${a + from} to ${a + to} cm.`,
      `${a + to} cm − ${a + from} cm = ${to - from} cm. The long strip is always 2 cm longer: 6 cm − 4 cm = 2 cm.`];
  });
}

function conversion(ui, parts, feet) {
  const big = feet ? 'ft' : 'km', small = feet ? 'in' : 'm', factor = feet ? 12 : 1000;
  const x = i => 40 + 48 * i;
  const b = board(ui, parts, 'conversion', 289, {size: 1, tile: 0, opened: feet ? 1 : 0});
  const resize = (s, size) => ({size, tile: Math.min(s.tile, size - 1), opened: s.opened & ((1 << size) - 1)});
  for (const d of [-1, 1]) b.control(`${d < 0 ? 'Remove' : 'Add'} 1 ${big}`, s => {
    const size = s.size + d;
    return size > 5 ? `At five ${big}, the end of the guide.` : size < 1 ? `Keep at least one ${big} on the guide.` : resize(s, size);
  });
  b.step('Inspect previous tile', 'tile', -1, 0, s => s.size - 1, 'At the first placed tile.');
  b.step('Inspect next tile', 'tile', 1, 0, s => s.size - 1, 'At the last placed tile.');
  b.control(`Open into ${number(factor)} ${small}`, s => ({...s, opened: s.opened | (1 << s.tile)}));
  b.control(`Regroup as 1 ${big}`, s => ({...s, opened: s.opened & ~(1 << s.tile)}));
  const endpoint = b.handle('Extend or retract the row by moving its endpoint', '↔', s => [x(s.size), 120], (s, xx, y) => {
    const k = stopAt(xx, y, 120, count(5).map(i => x(i + 1)), 25);
    return k < 0 ? null : resize(s, k + 1);
  });
  const inspect = b.handle('Slide the inspection grip under a placed tile', '▣', s => [x(s.tile + .5), 182], (s, xx, y) => {
    const k = stopAt(xx, y, 182, count(s.size).map(i => x(i + .5)), 24);
    return k < 0 ? null : {...s, tile: k};
  });
  return b.start(s => {
    const open = Boolean(s.opened & (1 << s.tile));
    count(6).forEach(i => {
      b.text(x(i), 22, `${i} ${big}`, 13);
      b.text(x(i), 41, number(i * factor), 13);
      b.line(x(i), 47, x(i), 56);
    });
    b.text(14, 41, small, 13);
    count(5).forEach(i => {
      const placed = i < s.size, expanded = Boolean(s.opened & (1 << i));
      const selected = s.tile === i;
      b.box(x(i), 56, 48, 31, {fill: placed ? soft : 'none', stroke: selected ? accent : placed ? ink : muted,
        'stroke-width': selected ? 2.5 : 1, 'stroke-dasharray': placed ? '' : '3 3', 'data-row-tile': i + 1, 'data-placed': placed});
      if (placed) {
        b.text(x(i + .5), 74, expanded ? `${number(factor)} ${small}` : `1 ${big}`, expanded ? 11 : 13);
        if (expanded) b.bracket(x(i) + 4, x(i + 1) - 4, 82, {'data-group': ''});
      }
    });
    b.line(x(s.size), 47, x(s.size), 97, {stroke: accent, 'stroke-width': 3, 'data-endpoint': ''});
    b.bracket(x(s.tile), x(s.tile + 1), 150);
    b.line(x(s.tile + .5), 150, x(s.tile + .5), 161, {stroke: accent});
    const caption = `Tile ${s.tile + 1}: ${open ? `1 ${big} = ${number(factor)} ${small}` : `grouped as 1 ${big}`}`;
    b.text(160, 224, caption);
    b.box(40, 236, 240, 26);
    b.group(`tile-detail-${s.tile}-${open}`, 40, 236, () => {
      if (feet && open) {
        b.partition(40, 280, 236, 26, factor, {'data-expanded': ''});
        count(factor).forEach(i => b.text(50 + 20 * i, 254, i + 1, 12));
      } else {
        b.text(160, 254, open ? 'Bundle of 1,000 meter units' : `One ${feet ? 'foot' : 'kilometer'}`);
      }
    });
    b.bracket(40, 280, 272);
    endpoint(s); inspect(s);
  }, s => {
    const opened = Boolean(s.opened & (1 << s.tile));
    return [`${s.size} ${s.size === 1 ? 'tile' : 'tiles'} placed. Tile ${s.tile + 1} ${opened ? (feet ? 'shows 12 inch spaces between 13 boundary marks' : 'shows one bundle of 1,000 meters') : `is grouped as 1 ${big}`}. Opening or regrouping leaves the endpoint fixed.`,
      `${s.size} ${big} = ${s.size} × ${number(factor)} ${small} = ${number(s.size * factor)} ${small}.`];
  });
}

function trip(ui, parts) {
  const x = i => 40 + 40 * i;
  const b = board(ui, parts, 'trip', 249, {stop: 0, meters: false, returning: false});
  const walk = (s, stop) => stop === s.stop ? s : ({...s, stop, returning: stop >= 3 && stop < s.stop && (s.stop === 5 || s.returning)});
  b.control('Walk one interval back', s => s.stop === 0 ? 'Already at the start.' : walk(s, s.stop - 1));
  b.control('Walk one interval forward', s => s.stop === 5 ? 'At the gate, the end of the trip.' : walk(s, s.stop + 1));
  b.control('Walk to the bridge', s => walk(s, 3));
  b.control('Walk to the gate', s => walk(s, 5));
  b.control('Trace back from gate to bridge', s => s.stop === 5 || (s.returning && s.stop > 3) ? walk({...s, stop: 5}, 3) : 'Reach the gate before tracing the second leg back.');
  b.control('Show kilometers', s => ({...s, meters: false}), s => !s.meters);
  b.control('Show meters', s => ({...s, meters: true}), s => s.meters);
  const walker = b.handle('Slide the walker between start and gate', '↔', s => [x(s.stop), 38], (s, xx, y) => {
    const k = stopAt(xx, y, 38, count(6).map(x), 23);
    return k < 0 ? null : k === s.stop ? s : walk(s, k);
  });
  return b.start(s => {
    const label = i => s.meters ? number(i * 500) : halves[i];
    const unit = s.meters ? 'm' : 'km';
    b.group('walker', x(s.stop), 53, () => {
      b.line(x(s.stop), 53, x(s.stop), 100, {stroke: accent, 'stroke-width': 3, 'data-walker': ''});
      b.box(x(s.stop) - 4, 96, 8, 8, {fill: accent, stroke: accent});
    });
    b.line(x(0), 100, x(6), 100);
    [{i: 0, name: 'Start'}, {i: 3, name: 'Bridge'}, {i: 5, name: 'Gate'}].forEach(({i, name}) => {
      b.line(x(i), 80, x(i), 108, {'stroke-width': 2.5, 'data-landmark': name});
      b.text(x(i), 78, name, 14).setAttribute('class', 'representation-clear-label');
    });
    count(7).forEach(i => {
      b.line(x(i), 94, x(i), 108, {'data-trip-tick': i});
      b.text(x(i), 126, label(i), 13);
    });
    b.text(160, 149, `Scale in ${unit} · each space is ${s.meters ? '500 m' : '½ km'}`, 14);
    [[0, 3, 173, 'First leg'], [3, 5, 215, 'Second leg']].forEach(([a, z, y, name]) => {
      b.bracket(x(a), x(z), y, {stroke: muted, 'data-leg': name});
      count(z - a).forEach(i => b.line(x(a + i + 1), y - 6, x(a + i + 1), y));
      const end = Math.min(s.stop, z);
      if (!s.returning && end > a) b.bracket(x(a), x(end), y, {'stroke-width': 3, 'data-progress': name});
      if (s.returning && a === 3) {
        b.bracket(x(s.stop), x(z), y, {'stroke-width': 3, 'data-return': ''});
        b.line(x(s.stop), y, x(s.stop) + 7, y + 5, {stroke: accent, 'stroke-width': 2});
      }
      b.text((x(a) + x(z)) / 2, y + 19, name, 14);
    });
    walker(s);
  }, s => {
    const n = s.stop, distance = `${s.meters ? number(n * 500) + ' m' : halves[n] + ' km'}`;
    const landmark = n === 0 ? 'Start' : n === 3 ? 'Bridge' : n === 5 ? 'Gate' : 'Walker';
    const at = `${landmark} at ${distance} from the start. Every interval is ½ km, or 500 m.`;
    if (s.returning) return [`${at} Tracing back from the gate: ${5 - n} ${n === 4 ? 'interval' : 'intervals'}.`,
      `2,500 m − ${number(n * 500)} m = ${number((5 - n) * 500)} m${n === 3 ? ', the second leg' : ''}.`];
    if (n === 5) return [at, 'First leg: 3 × 500 m = 1,500 m. Second leg: 2 × 500 m = 1,000 m. Total: 1,500 m + 1,000 m = 2,500 m.'];
    if (n === 4) return [at, 'First leg: 1,500 m. One more interval adds 500 m: 1,500 m + 500 m = 2,000 m.'];
    if (n > 0) return [at, `${n} × 500 m = ${number(n * 500)} m${n === 3 ? ', the first leg' : ''}.`];
    return [at, 'Move the walker to trace the two legs.'];
  });
}

export function specifications(ui) {
  const spec = (title, instruction, build, option) => ({title, instruction, setup: parts => build(ui, parts, option)});
  return {
    'align-length-starts-align-spines': spec('Line up the book spines', 'The dictionary sticks out. Does that make it longer? Drag ↔ to slide its starting end onto the ledge or an offset mark. You can also use the buttons.', align, true),
    'align-length-starts-common-start': spec('Compare the three copied spans', 'Drag each ↔ tab so its strip starts at the cord’s ledge. Move either strip away again to test when far ends can tell you which is longer. Or use the Align and Offset buttons.', align, false),
    'tile-run-gaps-and-overlaps': spec('Fit five tile-widths', 'Drag the upper ↔ tab a little left or right to move the last three tiles together. When they all touch, slide the lower tab to trace the edges. The buttons do the same moves.', tiles),
    'place-a-graduated-tool': spec('Dock a ruler and read the page', 'Is the page 8 inches long? Place the ruler so zero meets the near corner. Slide the cursor to the far corner or step through the inch marks.', page),
    'iterate-a-graduated-stick-shelf-edge': spec('Carry the yardstick along the shelf', 'How much of the yardstick fits after the first 3 feet? Place it at zero, then move zero to the last endpoint. Count only the part on the shelf.', iterate, {item: 'shelf', unit: 'ft', total: 4, estimate: 5, stick: 3}),
    'iterate-a-graduated-stick-room-length': spec('Carry the meter stick across the room', 'How many 1-meter lengths reach the far wall? Place zero at the first wall, then move it to each last endpoint. Undo a placement to watch the stick move back.', iterate, {item: 'room', unit: 'm', total: 5, estimate: 6, stick: 1}),
    'subdivide-the-same-span-shared-ends': spec('Split centimeters into millimeters', 'Why does the same strip measure 6 cm or 60 mm? Switch scales and watch for the new marks between the old ones. Slide the window or step to inspect any centimeter space.', subdivide, false),
    'translate-ruler-spans': spec('Slide and trace the strips', 'Does a strip get longer when its end lands on a bigger number? Slide the shared start, then choose which span to trace. Read the distance between its two marks.', translate),
    'subdivide-the-same-span-opening': spec('See where B and E end together', 'Do halves and quarters put the strip ends at the same place? Switch scales to see the new marks. Slide the window or step to inspect any half-inch space.', subdivide, true),
    'build-and-regroup-conversion-rows-kilometer-rows': spec('Build the kilometer rows', 'Drag ↔ to grow or shrink the row. Slide ▣ under any placed tile, then open it into a labeled meter bundle or regroup it. You can do every move with the buttons.', conversion, false),
    'build-and-regroup-conversion-rows-foot-rows': spec('Build the foot rows', 'Drag ↔ to grow or shrink the row. Slide ▣ under a placed foot to inspect it. Use Open or Regroup to change the magnified view without moving the endpoint. Or use the buttons for every move.', conversion, true),
    'join-converted-trip-intervals': spec('Walk the route in two units', 'Slide the walker ↔ to the bridge and then to the gate. Switch units with the buttons. Slide back from the gate to the bridge to check just the second leg, or use the walk and trace buttons.', trip),
  };
}
