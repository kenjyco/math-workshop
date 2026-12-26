const ink = 'var(--ink)', accent = 'var(--action-ink)', soft = 'var(--soft)', paper = 'var(--surface)';
const dash = {'stroke-dasharray': '5 4'};
const radians = degrees => degrees * Math.PI / 180;
const inside = ({x, y}, left, top, right, bottom) => x >= left && x <= right && y >= top && y <= bottom;
const hourOnFace = h => h % 12 || 12;
const clockTime = (time, suffix = '') => `${hourOnFace(Math.floor(time / 60))}:${String(time % 60).padStart(2, '0')}${suffix}`;

export function specifications(ui) {
  const {svg, svgLabel, button, diagram, dragTab, redrawTab, grip, bounds, contains, clamp, interrupt} = ui;
  const line = (g, x1, y1, x2, y2, style) => svg(g, 'line', {x1, y1, x2, y2, stroke: ink, 'stroke-width': 2, ...style});
  const path = (g, d, style) => svg(g, 'path', {d, fill: 'none', stroke: ink, 'stroke-width': 2, ...style});
  const box = (g, x, y, width, height, style) => svg(g, 'rect', {x, y, width, height, fill: soft, stroke: ink, 'stroke-width': 2, ...style});
  const dot = (g, cx, cy, r, style) => svg(g, 'circle', {cx, cy, r, fill: ink, ...style});
  function label(g, x, y, text, size = 17) {
    const node = svgLabel(g, x, y, text);
    node.style.fontSize = `${size}px`;
    return node;
  }
  const baseline = (g, x1, x2, y) => line(g, x1, y, x2, y, {'stroke-width': 4});
  const bracket = (g, a, b, y, text) => {
    path(g, `M ${a} ${y - 7} v 7 H ${b} v -7`);
    label(g, (a + b) / 2, y + 19, text);
  };

  // Each drawing can show a proposed state, but only commits change the lesson's
  // reading, equation and announcement. The frame, capture tab and buttons survive redraws.
  function board(parts, height, initial, render, movement) {
    const {scene, describePreview, current, equation, actions, status} = parts;
    const {frame, art, place, point} = diagram(scene, 'instruments-diagram', height);
    const drawing = svg(art, 'g', {});
    let state = initial, feedback = '';
    const tabs = [], controls = [];
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const syncReset = () => parts.setResetAvailable(!same(state, initial) || Boolean(feedback) || Boolean(drawing.getAnimations?.({subtree: true}).length));
    function draw(s, preview = false, held = null) {
      drawing.getAnimations?.({subtree: true}).forEach(animation => animation.cancel());
      tabs.forEach(({node}) => node.getAnimations?.().forEach(animation => animation.cancel()));
      drawing.replaceChildren();
      const [reading, calculation] = render(drawing, s);
      for (const {node, locate} of tabs) {
        if (node === held) continue;
        const p = locate(s);
        node.hidden = !p;
        node.style.display = p ? '' : 'none';
        if (p) place(node, p.x, p.y);
      }
      if (!preview) {
        current.textContent = [reading, feedback].filter(Boolean).join(' ');
        equation.textContent = calculation;
        for (const refresh of controls) refresh(s);
        syncReset();
      }
      return reading;
    }
    function commit(next, message = '', animate = false) {
      const previous = state;
      state = next;
      feedback = '';
      draw(state);
      if (animate && !same(previous, next) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        movement?.(drawing, previous, next, tabs.map(({node}) => node));
        drawing.getAnimations?.({subtree: true}).forEach(animation => { animation.onfinish = syncReset; });
        syncReset();
      }
      status.textContent = [message, current.textContent, equation.textContent].filter(Boolean).join(' ');
    }
    function control(text, change, {pressed} = {}) {
      const node = button(actions, 'instrument-action', text);
      controls.push(s => {
        if (typeof text === 'function') node.textContent = text(s);
        const next = change(s);
        node.setAttribute('aria-disabled', String(next === null || (!pressed && same(next, s))));
        if (pressed) node.setAttribute('aria-pressed', String(pressed(s)));
      });
      node.addEventListener('click', () => {
        const next = change(state);
        if (next !== null && !same(next, state)) {
          interrupt(frame);
          commit(next, '', true);
        }
      });
    }
    function drag(title, cue, locate, propose, {begin = () => ({}), follow = false, objectWidth = 0, floating} = {}) {
      const node = dragTab(frame, title, cue);
      if (objectWidth) {
        // The object is the visible grip; keep its whole width targetable on a large drawing.
        node.style.opacity = '0';
        node.style.width = `max(48px, ${100 * objectWidth / 320}%)`;
      }
      tabs.push({node, locate});
      const target = (s, travel, event, preview = false) => contains(bounds(frame), event.clientX, event.clientY)
        ? propose(s, point(event), travel, preview) : null;
      grip(node, event => ({s: state, travel: begin(state, point(event))}), [frame], {
        preview({s, travel}, event, moved) {
          const p = point(event);
          const next = moved ? target(s, travel, event, true) : null;
          if (follow && moved) {
            const pad = 24 / p.scale;
            place(node, clamp(p.x, pad, 320 - pad), clamp(p.y, pad, height - pad));
          } else if (next !== null) {
            const q = locate(next);
            if (q) place(node, q.x, q.y);
          } else {
            const q = locate(s);
            if (q) place(node, q.x, q.y);
          }
          const reading = draw(next ?? s, true, node);
          if (moved) floating?.(drawing, next ?? s, p);
          redrawTab(node, describePreview, !moved ? title : next !== null ? reading : 'No legal move here.');
        },
        clear() {
          redrawTab(node, describePreview, '');
          draw(state);
        },
        finish({s, travel}, event, moved) {
          if (moved) {
            const next = target(s, travel, event);
            if (next !== null) commit(next);
            else {
              feedback = 'Nothing moved. Use the labeled target or its button.';
              draw(state);
              status.textContent = current.textContent;
            }
          }
          return false;
        },
      });
    }
    return {control, drag, start() {
      draw(state);
      return () => { interrupt(frame); commit(initial, 'Reset.'); };
    }};
  }

  const timing = {duration: 300, easing: 'ease-out'};
  function slide(node, dx, dy) {
    if ((dx || dy) && node) node.animate([{transform: `translate(${dx}px, ${dy}px)`}, {transform: 'none'}], timing);
  }
  function rotate(node, x, y, degrees) {
    if (!degrees || !node) return;
    node.style.transformOrigin = `${x}px ${y}px`;
    node.animate([{transform: `rotate(${degrees}deg)`}, {transform: 'none'}], timing);
  }

  const books = [
    {name: 'picture book', mark: 'P', load: 1, width: 62, height: 14, markSize: 10},
    {name: 'dictionary', mark: 'D', load: 2, width: 45, height: 22},
  ];
  const washers = ['A', 'B'].map(mark => ({name: `washer ${mark}`, mark, load: 1, washer: true}));
  const packetMasses = [
    {name: 'packet', mark: 'P', load: 55, side: 0, width: 56, height: 22},
    {name: '50 g mass', mark: '50 g', load: 50, side: 1, width: 52, height: 24},
    {name: '5 g mass', mark: '5 g', load: 5, side: 1, width: 45, height: 18},
  ];
  const panName = ['left pan', 'right pan'];
  function itemShape(g, item, x, floor) {
    const {mark, washer, width, height, markSize = 14} = item;
    if (washer) {
      svg(g, 'ellipse', {cx: x, cy: floor - 8, rx: 22, ry: 8, fill: soft, stroke: ink, 'stroke-width': 2});
      svg(g, 'ellipse', {cx: x, cy: floor - 8, rx: 8, ry: 4, fill: paper, stroke: ink, 'stroke-width': 2});
      label(g, x, floor - 20, mark, 14);
    } else {
      box(g, x - width / 2, floor - height, width, height, {rx: 3});
      // Center the capital while leaving room below the baseline for the text box.
      label(g, x, floor - height / 2 + Math.round(markSize / 3), mark, markSize);
    }
  }
  function balance(parts, items, mode) {
    const initial = items.map(() => -1);
    const center = {x: 160, y: 53}, arm = 85;
    const load = (s, side) => items.reduce((sum, item, i) => sum + (s[i] === side ? item.load : 0), 0);
    const tilt = s => Math.sign(load(s, 1) - load(s, 0)) * 13;
    function pans(s) {
      const angle = radians(tilt(s));
      return [-1, 1].map(k => ({x: center.x + k * arm * Math.cos(angle), y: center.y + k * arm * Math.sin(angle)}));
    }
    function position(s, i) {
      const side = s[i];
      if (side === -1) return {x: items.length === 2 ? 90 + 140 * i : 56 + 104 * i, floor: 291};
      const p = pans(s)[side];
      // Reference slots are fixed: the same mass never crosses to the packet pan.
      return {x: p.x + (mode === 'packet' && side === 1 ? (i === 1 ? -34 : 34) : 0), floor: p.y + 99};
    }
    function reading(s) {
      const left = load(s, 0), right = load(s, 1);
      const location = side => items.filter((_, i) => s[i] === side).map(item => item.name).join(' and ') || 'empty';
      const compare = left === right ? (!left ? 'Empty pans: level.' : 'Loaded pans: level.') :
        `${left > right ? 'Left' : 'Right'} pan hangs lower. Tilt compares the loads; it does not give a reading.`;
      let result = '';
      if (mode === 'books' && left && right) result = 'The dictionary is heavier, although the picture book has the longer spine.';
      if (mode === 'washers' && left && right) result = 'The two washers weigh the same.';
      if (mode === 'packet' && left && left === right) result = 'Packet mass = 50 g + 5 g = 55 g.';
      return [`Left: ${location(0)}. Right: ${location(1)}. Tray: ${location(-1)}. ${compare}`, result];
    }
    function render(g, s) {
      const [a, b] = pans(s);
      path(g, 'M 135 198 L 160 53 L 185 198 Z', {fill: soft});
      baseline(g, 10, 310, 198);
      line(g, a.x, a.y, b.x, b.y, {'stroke-width': 5, 'data-part': 'beam'});
      dot(g, center.x, center.y, 6);
      for (const [side, p] of [a, b].entries()) {
        // Equal vertical suspension offsets keep the baskets horizontal at any tilt.
        const assembly = svg(g, 'g', {'data-assembly': side});
        path(assembly, `M ${p.x} ${p.y} V ${p.y + 24} M ${p.x - 68} ${p.y + 80} L ${p.x} ${p.y + 24} L ${p.x + 68} ${p.y + 80}`);
        path(assembly, `M ${p.x - 70} ${p.y + 85} l 8 14 h 124 l 8 -14`, {fill: soft, 'data-part': panName[side]});
        label(assembly, p.x, p.y + 121, side ? 'Right pan' : 'Left pan', 16);
      }
      box(g, 10, 219, 300, 83, {rx: 6, fill: paper, ...dash});
      label(g, 160, 323, 'Tray');
      items.forEach((item, i) => {
        const {x, floor} = position(s, i);
        const identity = svg(g, 'g', {'data-item': item.name});
        itemShape(identity, item, x, floor);
      });
      return reading(s);
    }
    function placeItem(s, i, to, swapOnDrop) {
      if (s[i] === to || (to !== -1 && items[i].side !== undefined && items[i].side !== to)) return null;
      const next = [...s];
      if (mode !== 'packet' && to !== -1) {
        const other = s.findIndex(side => side === to);
        if (other !== -1) {
          if (!swapOnDrop || s[i] === -1) return null;
          next[other] = s[i];
        }
      }
      next[i] = to;
      return next;
    }
    const w = board(parts, 331, initial, render, (g, a, b) => {
      rotate(g.querySelector('[data-part="beam"]'), center.x, center.y, tilt(a) - tilt(b));
      const previous = pans(a);
      pans(b).forEach((p, i) => slide(g.querySelector(`[data-assembly="${i}"]`), previous[i].x - p.x, previous[i].y - p.y));
      items.forEach((item, i) => {
        const from = position(a, i), to = position(b, i);
        slide(g.querySelector(`[data-item="${item.name}"]`), from.x - to.x, from.floor - to.floor);
      });
    });
    items.forEach((item, i) => {
      const half = item.washer ? 8 : item.height / 2;
      w.drag(`Drag ${item.name} to a pan or back to the tray.`, '', s => {
        const p = position(s, i);
        return {x: p.x, y: p.floor - half};
      }, (s, p) => {
        if (inside(p, 10, 219, 310, 302)) return placeItem(s, i, -1, true);
        const side = pans(s).findIndex(q => inside(p, q.x - 74, q.y + 26, q.x + 74, q.y + 107));
        return side === -1 ? null : placeItem(s, i, side, true);
      }, {follow: true, objectWidth: item.width ?? 44, floating(g, s, p) {
        const at = position(s, i);
        const x = clamp(p.x, 32, 288), y = clamp(p.y, 22, 307);
        g.querySelector(`[data-item="${item.name}"]`).setAttribute('transform', `translate(${x - at.x} ${y + half - at.floor})`);
      }});
      for (const side of item.side === undefined ? [0, 1] : [item.side]) {
        w.control(`Place ${item.name} on the ${panName[side]}`, s => placeItem(s, i, side, false));
      }
      w.control(`Remove ${item.name} to the tray`, s => placeItem(s, i, -1, false));
    });
    if (mode !== 'packet') w.control(`Swap the ${mode}`, s => s.includes(-1) ? null : [s[1], s[0]]);
    return w.start();
  }

  const clockConfig = {
    hour: {base: 3, first: 0, last: 60, step: 30, stepName: 'half hour', suffix: ''},
    five: {base: 7, first: 0, last: 60, step: 5, stepName: '5 minutes', suffix: ' a.m.'},
    minute: {base: 3, first: 48, last: 67, step: 1, stepName: '1 minute', suffix: ' p.m.'},
  };
  function clock(parts, kind) {
    const {base, first, last, step, stepName, suffix} = clockConfig[kind];
    const cx = 160, cy = 157, gripR = 126;
    const pos = (r, degrees) => ({x: cx + r * Math.sin(radians(degrees)), y: cy - r * Math.cos(radians(degrees))});
    const atMinute = (r, minute) => pos(r, 6 * minute);
    const measure = p => Math.atan2(p.x - cx, cy - p.y) * 180 / Math.PI;
    const clockReading = (h, m) => clockTime(60 * h + m, suffix);
    function arc(g, r, a, b, style) {
      if (a === b) return;
      // Two arcs can make a full circle without making 0 and 60 the same state.
      const start = atMinute(r, a), mid = atMinute(r, (a + b) / 2), end = atMinute(r, b);
      path(g, `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${mid.x} ${mid.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`, style);
    }
    function render(g, {h, m, sweepMinute}) {
      const visible = sweepMinute ?? m;
      dot(g, cx, cy, 95, {fill: paper, stroke: ink, 'stroke-width': 2});
      arc(g, 112, first, last, {stroke: ink, ...dash, 'data-part': 'sweep-track'});
      arc(g, 112, first, visible, {stroke: accent, 'stroke-width': 5, 'data-part': 'swept-arc'});
      const numbers = svg(g, 'g', {class: 'representation-clear-label'});
      for (let tick = 0; tick < 60; tick += kind === 'minute' ? 1 : 5) {
        const major = tick % 5 === 0;
        const a = atMinute(major ? 82 : 88, tick), b = atMinute(94, tick);
        line(g, a.x, a.y, b.x, b.y, {'stroke-width': major ? 2.4 : 1, 'data-tick': tick});
        if (major) {
          const p = atMinute(69, tick);
          label(numbers, p.x, p.y + 5, hourOnFace(tick / 5));
          if (kind === 'five') {
            const inner = pos(53, 6 * tick + 11);
            label(numbers, inner.x, inner.y + 4, tick, 13);
          }
        }
      }
      for (const [name, r, deg, width] of [['hour', 44, 30 * h + visible / 2, 7], ['minute', 82, visible * 6, 3]]) {
        const p = pos(r, deg);
        line(g, cx, cy, p.x, p.y, {stroke: name === 'minute' ? accent : ink,
          'stroke-width': width, 'stroke-linecap': 'round', 'data-hand': name});
      }
      // A hand can point at a numeral without crossing out its digits.
      g.append(numbers);
      const tip = atMinute(97, visible), rail = atMinute(gripR, visible);
      line(g, tip.x, tip.y, rail.x, rail.y, {stroke: accent, ...dash, 'data-part': 'rim-link'});
      dot(g, cx, cy, 4.5);
      const minutes = m % 60, hour = hourOnFace(h + Math.floor(m / 60)), next = hourOnFace(hour + 1);
      const mark = minutes % 5 ? `${minutes % 5} minute ${minutes % 5 === 1 ? 'tick' : 'ticks'} past ${hourOnFace(Math.floor(minutes / 5))}` :
        `at ${hourOnFace(minutes / 5)}`;
      const hand = minutes === 0 ? `on ${hour}` : minutes === 30 ? `halfway from ${hour} to ${next}` :
        kind === 'five' && minutes === 20 ? `one third of the way from ${hour} to ${next}` :
        kind === 'five' && (minutes === 50 || minutes === 55) ? `${60 - minutes} minutes from reaching ${next}; the hour still reads ${hour}` :
        `between ${hour} and ${next}`;
      const time = clockReading(h, m);
      return [sweepMinute === undefined ? `Long hand ${mark}. Short hand ${hand}.` : `Release here for ${time}`, time];
    }
    const w = board(parts, 314, {h: base, m: first}, render, (g, a, b, [tab]) => {
      const hours = ((a.h - b.h + 18) % 12) - 6;
      const delta = a.m - b.m;
      rotate(g.querySelector('[data-hand="hour"]'), cx, cy, 30 * hours + delta / 2);
      rotate(g.querySelector('[data-hand="minute"]'), cx, cy, 6 * delta);
      rotate(g.querySelector('[data-part="rim-link"]'), cx, cy, 6 * delta);
      if (delta) {
        // The native grip lands at the committed reading. Follow the same circular
        // path on a named step instead of sliding across the face numerals.
        const scale = g.ownerSVGElement.getBoundingClientRect().width / 320;
        const destination = atMinute(gripR, b.m);
        tab.animate(Array.from({length: 13}, (_, i) => {
          const position = atMinute(gripR, b.m + delta * (1 - i / 12));
          return {transform: `translate(${(position.x - destination.x) * scale}px, ${(position.y - destination.y) * scale}px)`};
        }), timing);
      }
    });
    w.drag('Sweep the minute hand along the clock rim.', '↻', s => atMinute(gripR, s.sweepMinute ?? s.m), (s, p, travel, preview) => {
      const r = Math.hypot(p.x - cx, p.y - cy);
      if (r < 75 || r > gripR + 24 / p.scale + 3) return null;
      const angle = measure(p);
      // Accumulate the small signed changes between pointer samples. Crossing 12
      // cannot wrap time to the start, and reversing the sweep reverses the change.
      let delta = ((angle - travel.angle + 540) % 360) - 180;
      if (delta === -180 && travel.minutes <= first) delta = 180;
      travel.angle = angle;
      travel.minutes += delta / 6;
      const snapped = first + step * Math.round((travel.minutes - first) / step + 1e-10);
      if (snapped < first || snapped > last) return null;
      return preview ? {...s, m: snapped, sweepMinute: clamp(travel.minutes, first, last)} : {...s, m: snapped};
    }, {begin: (s, p) => ({angle: measure(p), minutes: s.m})});
    for (const [word, delta] of [['Earlier', -step], ['Later', step]]) {
      w.control(`${word} by ${stepName}`, s => s.m + delta < first || s.m + delta > last ? null : {...s, m: s.m + delta});
    }
    if (kind === 'hour') {
      for (const h of [3, 12]) w.control(`${h} o’clock start`, s => s.h === h ? s : {h, m: 0}, {pressed: s => s.h === h});
    } else if (kind === 'five') {
      for (const m of [20, 50, 55]) w.control(`Compare at ${clockReading(base, m)}`, s => ({...s, m}), {pressed: s => s.m === m});
    }
    return w.start();
  }

  function duration(parts) {
    const x = i => 36 + 13 * i, axis = 78, total = 19, hour = 12;
    const time = i => clockTime(3 * 60 + 48 + i, ' p.m.');
    const starts = {first: 0, last: total};
    const landmarks = [0, hour, total];
    const move = (s, i) => ({i, anchor: s.i !== i && (s.i === 0 || s.i === total) ? s.i : s.anchor});
    function render(g, {i, anchor}) {
      const lo = Math.min(anchor, i), hi = Math.max(anchor, i);
      line(g, x(0), axis, x(total), axis);
      for (let tick = 0; tick <= total; tick++) {
        const major = landmarks.includes(tick);
        line(g, x(tick), axis - (major ? 12 : 6), x(tick), axis + 8, {'data-minute': tick});
      }
      const segments = [[lo, Math.min(hour, hi)], [Math.max(hour, lo), hi]];
      segments.forEach(([a, b], j) => {
        if (b > a) line(g, x(a), axis - 15, x(b), axis - 15, {stroke: j ? ink : accent,
          'stroke-width': 5, ...(j ? dash : {}), 'data-trail': j});
      });
      if (i !== anchor) {
        const end = x(i), from = end + Math.sign(anchor - i) * 7;
        path(g, `M ${from} ${axis - 21} L ${end} ${axis - 15} L ${from} ${axis - 9}`, {stroke: accent});
      }
      for (const [j, text] of [[0, '3:48'], [hour, '4:00'], [total, '4:07']]) label(g, x(j), 41, text);
      const cursor = svg(g, 'g', {'data-part': 'cursor'});
      line(cursor, x(i), axis + 8, x(i), 121, {stroke: accent, 'stroke-width': 3});
      dot(cursor, x(i), axis, 5, {fill: accent});
      bracket(g, x(0), x(hour), 189, '12 minutes');
      bracket(g, x(hour), x(total), 189, '7 minutes');
      const a = Math.max(0, Math.min(hour, hi) - lo), b = Math.max(0, hi - Math.max(hour, lo));
      const distance = hi - lo;
      const direction = i === anchor ? `At ${time(i)}` : `${time(i)} · ${distance} ${distance === 1 ? 'minute' : 'minutes'} ${i < anchor ? 'back from' : 'forward from'} ${time(anchor)}`;
      const calculation = a && b ? `${i > anchor ? `${a} + ${b}` : `${b} + ${a}`} = ${distance} minutes` :
        `${distance} of 19 minutes traced`;
      return [`${direction} Each space is one minute.`, calculation];
    }
    const w = board(parts, 221, {i: 0, anchor: 0}, render, (g, a, b) =>
      slide(g.querySelector('[data-part="cursor"]'), x(a.i) - x(b.i), 0));
    w.drag('Slide the time cursor one minute space at a time.', '↔', s => ({x: x(s.i), y: 133}), (s, p) =>
      inside(p, 18, 53, 302, 164) ? move(s, clamp(Math.round((p.x - x(0)) / 13), 0, total)) : null);
    for (const delta of [-1, 1]) {
      const dir = delta < 0 ? 'Back' : 'Forward';
      w.control(`${dir} 1 minute`, s => s.i + delta < 0 || s.i + delta > total ? null : move(s, s.i + delta));
      const nextMark = s => delta < 0 ? [...landmarks].reverse().find(j => j < s.i) : landmarks.find(j => j > s.i);
      w.control(s => nextMark(s) === undefined ? `No ${delta < 0 ? 'earlier' : 'later'} mark` : `Trace to ${time(nextMark(s))}`,
        s => nextMark(s) === undefined ? null : move(s, nextMark(s)));
    }
    w.control('Start at 3:48 p.m.', () => ({i: starts.first, anchor: starts.first}));
    w.control('Start at 4:07 p.m.', () => ({i: starts.last, anchor: starts.last}));
    return w.start();
  }

  function platformScale(parts) {
    const x = i => 44 + 58 * i, deck = 148, tickY = deck + 65;
    const zoneTop = 37;
    const initial = {loaded: false, cursor: 0};
    const sack = {mark: 'Sack', width: 65, height: 29};
    function render(g, {loaded, cursor}) {
      box(g, 20, deck, 280, 98, {rx: 5, fill: paper});
      baseline(g, 20, 300, deck);
      box(g, 23, zoneTop, 140, deck - zoneTop, {rx: 5, fill: paper, ...dash});
      label(g, 93, 32, 'Platform');
      box(g, 182, zoneTop, 115, deck - zoneTop, {rx: 5, fill: paper, ...dash});
      label(g, 240, 32, 'Tray');
      itemShape(svg(g, 'g', {'data-item': 'sack'}), sack, loaded ? 93 : 240, deck - 1);
      const kg = loaded ? 3 : 0;
      label(g, 160, deck + 24, 'Mass (kg)');
      line(g, x(0), tickY, x(4), tickY);
      for (let i = 0; i <= 4; i++) {
        line(g, x(i), tickY - 6, x(i), tickY + 6, {'data-kg': i});
        label(g, x(i), tickY + 23, i);
      }
      path(g, `M ${x(kg) - 6} ${tickY - 23} h 12 l -6 17 Z`, {fill: ink, 'data-part': 'instrument-pointer'});
      if (loaded) path(g, `M ${x(cursor)} ${tickY + 25} v 8 m -5 -4 l 5 -4 l 5 4`,
        {stroke: accent, 'stroke-width': 2.5, 'data-part': 'reading-cursor'});
      if (!loaded) return ['Platform empty. The scale pointer rests at zero.', 'Scale reading: 0 kg'];
      const comparison = cursor === kg ? 'Cursor and pointer match.' : `Cursor is on the ${cursor} kg mark, ${cursor < kg ? 'left' : 'right'} of the pointer.`;
      return [`Sack on the platform. ${comparison} Each interval is 1 kg.`, 'Scale reading: 3 kg, halfway between 2 kg and 4 kg'];
    }
    const w = board(parts, tickY + 105, initial, render, (g, a, b) => {
      slide(g.querySelector('[data-item="sack"]'), (a.loaded ? 93 : 240) - (b.loaded ? 93 : 240), 0);
      slide(g.querySelector('[data-part="instrument-pointer"]'), x(a.loaded ? 3 : 0) - x(b.loaded ? 3 : 0), 0);
      if (a.loaded && b.loaded) slide(g.querySelector('[data-part="reading-cursor"]'), x(a.cursor) - x(b.cursor), 0);
    });
    const load = (s, loaded) => s.loaded === loaded ? null : {loaded, cursor: 0};
    w.drag('Drag the sack between the platform and the tray.', '', s => ({x: s.loaded ? 93 : 240, y: deck - 16}), (s, p) => {
      if (inside(p, 23, zoneTop, 163, deck)) return load(s, true);
      if (inside(p, 182, zoneTop, 297, deck)) return load(s, false);
      return null;
    }, {follow: true, objectWidth: sack.width, floating(g, s, p) {
      g.querySelector('[data-item="sack"]').setAttribute('transform', `translate(${clamp(p.x, 34, 286) - (s.loaded ? 93 : 240)} ${clamp(p.y, 54, deck - 16) - (deck - 16)})`);
    }});
    w.drag('Slide the separate reading cursor along the kilogram marks.', '↔', s => s.loaded ? {x: x(s.cursor), y: tickY + 64} : null, (s, p) =>
      s.loaded && inside(p, 24, tickY - 16, 296, tickY + 90) ? {...s, cursor: clamp(Math.round((p.x - x(0)) / 58), 0, 4)} : null);
    w.control('Place sack on the platform', s => load(s, true));
    w.control('Remove sack to the tray', s => load(s, false));
    for (const delta of [-1, 1]) w.control(`Move reading cursor ${delta < 0 ? 'left' : 'right'} one mark`, s =>
      s.loaded && s.cursor + delta >= 0 && s.cursor + delta <= 4 ? {...s, cursor: s.cursor + delta} : null);
    return w.start();
  }

  function meniscus(parts) {
    const y = liters => 240 - 45 * liters;
    function render(g, eye) {
      const water = y(3);
      // The quadratic's midpoint is its lowest point: the control point is
      // equally far below the calibration line as the two ends are above it.
      const surface = `M 76 ${water - 9} Q 127 ${water + 9} 178 ${water - 9}`;
      path(g, `${surface} V ${y(0)} H 76 Z`, {fill: soft, stroke: 'none', 'data-part': 'water-fill'});
      path(g, surface, {stroke: accent, 'stroke-width': 3, 'data-part': 'meniscus'});
      path(g, 'M 76 40 V 240 H 178 V 40');
      baseline(g, 60, 194, y(0) + 3);
      label(g, 47, 34, 'Liters (L)');
      for (let i = 0; i <= 4; i++) {
        line(g, 65, y(i), 76, y(i), {'data-liter': i});
        label(g, 51, y(i) + 5, i);
      }
      line(g, 266, y(4) - 12, 266, y(2) + 12, dash);
      const aligned = eye === 3;
      line(g, 67, y(eye), 244, y(eye), {stroke: accent, ...(aligned ? {'stroke-width': 3} : dash), 'data-part': 'sightline'});
      if (aligned) dot(g, 127, water, 4, {fill: accent});
      label(g, 266, 198, 'Eye rail');
      return [aligned ? 'Aligned: the sightline meets the bottom of the water curve.' :
        `Not aligned: the sightline is ${eye > 3 ? 'above' : 'below'} the bottom of the water curve.`,
      aligned ? 'Liquid volume: 3 L (1 L per interval)' : 'The water stays still. Move the eye to read it.'];
    }
    const w = board(parts, 260, 4, render, (g, a, b) =>
      slide(g.querySelector('[data-part="sightline"]'), 0, y(a) - y(b)));
    w.drag('Move the eye straight up or down along the rail.', 'Eye', eye => ({x: 266, y: y(eye)}), (_, p) =>
      inside(p, 230, y(4) - 24, 302, y(2) + 24) ? clamp(Math.round((y(0) - p.y) / 45), 2, 4) : null);
    for (const delta of [-1, 1]) w.control(`Move eye ${delta < 0 ? 'down' : 'up'} one mark`, eye =>
      eye + delta < 2 || eye + delta > 4 ? null : eye + delta);
    return w.start();
  }

  function massJoin(parts) {
    const a = {mark: '55 g', width: 62, height: 26}, b = {mark: '35 g', width: 53, height: 23};
    function render(g, state) {
      const joined = state === 'joined';
      box(g, 15, 45, 184, 93, {rx: 6, fill: paper, ...dash});
      label(g, 107, 34, 'Pan');
      box(g, 211, 45, 94, 93, {rx: 6, fill: paper, ...dash});
      label(g, 258, 34, 'Tray');
      baseline(g, 15, 199, 138);
      itemShape(svg(g, 'g', {'data-packet': 55}), a, 63, 136);
      itemShape(svg(g, 'g', {'data-packet': 35}), b, joined ? 154 : 258, 136);
      label(g, 160, 169, 'Mass on the pan');
      const start = 25, w55 = 55 * 3, w35 = 35 * 3;
      box(g, start, 182, w55, 33, {'data-segment': 55});
      label(g, start + w55 / 2, 204, '55 g');
      if (joined) {
        box(g, start + w55, 182, w35, 33, {fill: paper, 'data-segment': 35});
        label(g, start + w55 + w35 / 2, 204, '35 g');
      }
      bracket(g, start, start + w55 + (joined ? w35 : 0), 230, joined ? '90 g' : '55 g');
      return [joined ? 'Both packets are on the pan.' : 'The 55 g packet stays on the pan. The 35 g packet is in the tray.',
        joined ? '55 g + 35 g = 90 g' : state === 'removed' ? '90 g − 35 g = 55 g' : '55 g on the pan'];
    }
    const w = board(parts, 263, 'start', render, (g, from) => {
      slide(g.querySelector('[data-packet="35"]'), from === 'joined' ? -104 : 104, 0);
      g.querySelector('[data-segment="35"]')?.animate([{opacity: .2}, {opacity: 1}], timing);
    });
    w.control('Add 35 g to the pan', s => s === 'joined' ? null : 'joined');
    w.control('Remove 35 g to the tray', s => s === 'joined' ? 'removed' : null);
    return w.start();
  }

  function measuredPour(parts) {
    const base = 288, band = 38, top = base - 5 * band;
    const x = [30, 190], width = 100;
    const amount = (j, k) => j === 0 ? 5 - k : k;
    function change({k}, delta) {
      const next = k + delta;
      return next < 0 || next > 2 ? null : {k: next, last: delta};
    }
    function render(g, {k, last}) {
      for (let j = 0; j < 2; j++) {
        const left = x[j], middle = left + width / 2, n = amount(j, k);
        label(g, middle, 21, j ? 'Catch jug' : 'Starting jug');
        path(g, `M ${left} ${top - 9} V ${base} h ${width} V ${top - 9}`, {'stroke-width': 2.5});
        for (let i = 0; i <= 5; i++) {
          const y = base - i * band;
          const transferred = last === (j ? 1 : -1) && i === n;
          if (i > 0 && i <= n) {
            // Liters leave the top in order and return in reverse order.
            const fill = svg(g, 'g', {'data-liter': j ? 6 - i : i});
            box(fill, left + 1, y, width - 2, band, {fill: soft, stroke: transferred ? accent : 'none',
              ...(transferred ? dash : {}), 'data-band': j, 'data-liter-index': i});
            if (transferred) label(fill, middle, y + 25, last === 1 ? '1 L poured' : '1 L back', 14);
          }
          if (i) line(g, left, y, left + width, y, {'stroke-width': 1, ...dash});
          line(g, left, y, left + 14, y);
          label(g, left - 12, y + 5, i, 15);
        }
        baseline(g, left - 1, left + width + 1, base);
        label(g, middle, base + 25, `${n} L`);
      }
      bracket(g, x[0], x[1] + width, 336, '5 L altogether');
      const whole = `${5 - k} L + ${k} L = 5 L altogether`;
      const change = last === -1 ? `${4 - k} L + 1 L = ${5 - k} L in the starting jug` :
        last === 1 ? `5 L − ${k} L = ${5 - k} L in the starting jug` : '';
      return [`Starting jug: ${5 - k} L. Catch jug: ${k} L. Each band is 1 L.`, [change, whole].filter(Boolean).join('; ')];
    }
    const w = board(parts, 367, {k: 0, last: 0}, render, (g, a, b) => {
      const out = b.k > a.k;
      const identity = 6 - Math.max(a.k, b.k);
      const from = out ? 0 : 1, to = 1 - from;
      const moved = g.querySelector(`[data-liter="${identity}"]`);
      g.append(moved); // Keep the moving band in front of both jugs.
      slide(moved, x[from] - x[to], band * (amount(to, b.k) - amount(from, a.k)));
    });
    w.control(s => s.k === 2 ? '2 L poured' : 'Pour 1 L into the catch jug', s => change(s, 1));
    w.control('Return 1 L to the starting jug', s => change(s, -1));
    return w.start();
  }

  const spec = (title, instruction, setup) => ({title, instruction, setup});
  const sweep = 'Move the long hand by its rim grip or use the time buttons. Watch how far the short hand moves.';
  return {
    'compare-equal-arm-pans-swap-pans': spec('Swap the books on the balance',
      'Is the book with the longer spine heavier? Put one book on each pan. Swap them and check which book still goes down.',
      p => balance(p, books, 'books')),
    'compare-equal-arm-pans-equal-weight': spec('Balance two identical washers',
      'Can loaded pans be level, too? Use the buttons or move the washers themselves. Compare an empty balance, one washer, and one washer on each side.',
      p => balance(p, washers, 'washers')),
    'coupled-clock-hands-opening': spec('Where is the short hand at half past?', sweep, p => clock(p, 'hour')),
    'coupled-clock-hands-opening-five-minute-readings': spec('Sweep the dial by fives',
      `When the long hand is nearly back to 12, is it 8 o’clock yet? ${sweep} The inner numbers count minutes past 12.`, p => clock(p, 'five')),
    'coupled-clock-hands-opening-minutes-across-the-hour': spec('What changes when the clock reaches 4:00?', `Each small tick is one minute. ${sweep}`, p => clock(p, 'minute')),
    'trace-duration-across-an-hour': spec('Trace the minutes on either side of four',
      'How many minutes pass from 3:48 to 4:07? Trace the minute spaces or jump to the marked times. Start at 4:07 to check the same distance backward.', duration),
    'compare-equal-arm-pans-weigh-the-packet-and-sack': spec('Balance the packet with known masses',
      'How many grams balance the packet? Move the packet (P) to the left pan and try known masses on the right. Use the buttons or move the objects.',
      p => balance(p, packetMasses, 'packet')),
    'read-a-zeroed-platform-scale': spec('Zero the scale and weigh the sack',
      'What does the scale read with and without the sack? Move the sack to the platform. Move the reading cursor to match the pointer without changing the load.', platformScale),
    'read-at-meniscus-eye-level': spec('Read the jug at eye level',
      'Slide the eye along the rail until the sightline meets the bottom of the water curve. The water does not move.', meniscus),
    'join-and-remove-mass-packets': spec('Join and remove the mass packets',
      'How does adding or removing 35 g change the mass on the pan? Watch the same packet move and compare its width in the mass bar.', massJoin),
    'pour-and-return-a-measured-part': spec('Pour out and return measured liters',
      'If 2 liters leave the first jug, how much stays? Pour or return 1 liter at a time. Follow the moving band: the total in the two jugs stays 5 L.', measuredPour),
  };
}
