const radians = d => d * Math.PI / 180;
const degrees = r => r * 180 / Math.PI;
const mod = (n, m) => ((n % m) + m) % m;
const xy = (x, y) => ({x, y});
const add = (p, q) => xy(p.x + q.x, p.y + q.y);
const sub = (p, q) => xy(p.x - q.x, p.y - q.y);
const mul = (p, k) => xy(p.x * k, p.y * k);
const dot = (p, q) => p.x * q.x + p.y * q.y;
const normal = p => xy(-p.y, p.x);
const length = p => Math.hypot(p.x, p.y);
const unit = p => mul(p, 1 / length(p));
const mid = (p, q) => mul(add(p, q), .5);
const between = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => add(p, mul(sub(q, p), t));
const distance = (p, q) => length(sub(p, q));
const polar = (c, r, d) => add(c, xy(r * Math.cos(radians(d)), -r * Math.sin(radians(d))));
const angle = (c, p) => degrees(Math.atan2(c.y - p.y, p.x - c.x));
const pair = p => `${p.x} ${p.y}`;
const ink = 'var(--ink)', accent = 'var(--action-ink)', soft = 'var(--soft)', rule = 'var(--rule)';
const dashed = {'stroke-dasharray': '5 4'};
let clipSerial = 0;

export function specifications(ui) {
  const {svg, element, svgLabel, button, grip, diagram, dragTab, redrawTab, bounds, contains, clamp, interrupt} = ui;
  const path = (g, d, style) => svg(g, 'path', {d, fill: 'none', stroke: ink, 'stroke-width': 2, ...style});
  const stroke = (g, a, b, style) => path(g, `M ${pair(a)} L ${pair(b)}`, style);
  const polygon = (g, points, style) => svg(g, 'polygon', {
    points: points.map(pair).join(' '), fill: 'none', stroke: ink, 'stroke-width': 2, 'stroke-linejoin': 'round', ...style,
  });
  const circle = (g, p, r, style) => svg(g, 'circle', {cx: p.x, cy: p.y, r, fill: ink, ...style});
  const label = (g, p, text, size = 16) => {
    const node = svgLabel(g, p.x, p.y, text);
    node.style.fontSize = `${size}px`;
    return node;
  };
  function arrow(g, a, b, style = {}, size = 10) {
    const v = unit(sub(b, a));
    const base = sub(b, mul(v, size));
    const wing = mul(normal(v), size * .43);
    stroke(g, a, base, style);
    polygon(g, [b, add(base, wing), sub(base, wing)], {fill: style.stroke || ink, stroke: 'none'});
  }
  const arcTo = (c, r, a, b) => `A ${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b < a ? 1 : 0} ${pair(polar(c, r, b))}`;
  const arc = (g, c, r, a, b, style) => path(g, `M ${pair(polar(c, r, a))} ${arcTo(c, r, a, b)}`, style);
  const sector = (c, r, a, b) => `M ${pair(c)} L ${pair(polar(c, r, a))} ${arcTo(c, r, a, b)} Z`;
  function ticks(g, c, r, a, b, size = 12) {
    for (let d = a; d <= b; d++) {
      const long = d % 10 === 0 || d === a || d === b;
      const n = long ? size : d % 5 === 0 ? size * .65 : size * .36;
      stroke(g, polar(c, r - n, d), polar(c, r, d), {'stroke-width': long ? 1.6 : .8});
    }
  }
  function square(g, p, u, v) {
    const a = add(p, mul(u, 11)), b = add(p, mul(v, 11));
    path(g, `M ${pair(a)} L ${pair(add(a, sub(b, p)))} L ${pair(b)}`, {'stroke-width': 1.7});
  }
  function target(g, p, r = 10) {
    circle(g, p, r, {fill: 'none', stroke: accent, 'stroke-width': 2, ...dashed});
  }

  // A grip proposes a new immutable state. Only finish commits; the shared grip
  // clears the transient drawing even on interruption, cancellation or resize.
  function board(parts, height, initial, render, motion) {
    const {scene, describePreview, current, equation, actions, status} = parts;
    const {frame, art, place, point} = diagram(parts.stage || scene, 'angles-diagram', height);
    const layer = svg(art, 'g', {});
    let state = initial, feedback = '', animation = 0, shown = initial;
    const atEntry = () => Object.keys(initial).every(key => initial[key] === state[key]);
    const syncReset = (preview = false) => parts.setResetAvailable?.(!atEntry() || Boolean(feedback || animation || preview));
    const tabs = [], updates = [];
    function draw(s, preview = false) {
      layer.replaceChildren();
      const reading = render(layer, s, preview);
      if (!preview) {
        [current.textContent, equation.textContent] = reading;
        if (feedback) current.textContent = `${feedback} ${current.textContent}`;
        syncReset();
        for (const {node, locate} of tabs) {
          const p = locate(s);
          node.hidden = !p;
          // The pilot's tab has display:grid; hidden must override it locally.
          node.style.display = p ? '' : 'none';
          if (p) place(node, p.x, p.y);
        }
        updates.forEach(fn => fn(s));
      }
      return reading[0];
    }
    function say(text) { status.textContent = text; }
    function cancel() { cancelAnimationFrame(animation); animation = 0; }
    function reject(message) {
      cancel(); shown = state; feedback = message; draw(state); say(current.textContent);
    }
    function commit(next, message, animate = false) {
      const from = shown;
      cancel(); feedback = ''; state = shown = next;
      draw(state);
      say(`${message ? `${message} ` : ''}${current.textContent} ${equation.textContent}`.trim());
      if (!animate || !motion || !motion(from, next, 0) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const start = performance.now();
      function paint(t) { shown = motion(from, next, t); draw(shown, true); }
      function tick(now) {
        const t = clamp((now - start) / 390, 0, 1);
        if (t === 1 || frame.closest('[hidden]')) { animation = 0; shown = state; draw(state); return; }
        paint(t * t * (3 - 2 * t));
        animation = requestAnimationFrame(tick);
      }
      paint(0);
      animation = requestAnimationFrame(tick);
      syncReset();
    }
    function control(text, action, {selected, enabled} = {}, parent = actions) {
      const node = button(parent, 'angle-action', text);
      updates.push(s => {
        if (selected) node.setAttribute('aria-pressed', String(selected(s)));
        if (enabled) {
          node.disabled = !enabled(s);
          node.setAttribute('aria-disabled', String(node.disabled));
        }
      });
      node.addEventListener('click', () => {
        interrupt(frame);
        if (!enabled || enabled(state)) commit(action(state), '', true);
      });
      return node;
    }
    function drag(title, cue, locate, proposal, complete = (_s, next) => next) {
      const node = dragTab(frame, title, cue);
      tabs.push({node, locate});
      const get = (s, e, moved) => moved && contains(bounds(frame), e.clientX, e.clientY) ? proposal(s, point(e)) : null;
      grip(node, () => { cancel(); shown = state; draw(state); return state; }, [frame], {
        preview(s, e, moved) {
          const next = get(s, e, moved);
          if (moved) {
            const p = point(e);
            const pad = 24 / p.scale;
            place(node, clamp(p.x, pad, 320 - pad), clamp(p.y, pad, height - pad));
          }
          syncReset(moved);
          if (!next && moved) draw(s, true);
          redrawTab(node, describePreview, next ? draw(next, true) :
            (moved ? 'Outside the drop area. Release to keep your place.' : title));
        },
        clear() { redrawTab(node, describePreview, ''); draw(state); },
        finish(s, e, moved) {
          const candidate = get(s, e, moved);
          const next = candidate && complete(s, candidate);
          if (next) commit(next);
          else if (moved) reject('No change. Release on the marked path.');
          return false;
        },
      });
    }
    function choices(name) {
      const row = element(parts.scene, 'div', 'representation-actions');
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', name);
      return row;
    }
    return {actions, control, drag, choices, start() {
      draw(state);
      return () => { interrupt(frame); commit(initial, 'Reset.'); };
    }};
  }

  function protractor(parts, construct) {
    // Leave room on the side where the handle travels. The straight edge
    // and both scales always move about the same center.
    const vertex = xy(construct ? 196 : 124, 179), parked = xy(vertex.x, 319), r = 116;
    const left = polar(vertex, r, 180);
    // Leave the marked tick visible beside the square grip, even on a diagonal.
    const gripPoint = d => {
      const a = radians(d);
      return polar(vertex, r + 44 / Math.max(Math.abs(Math.cos(a)), Math.sin(a)), d);
    };
    const initial = {docked: false, zero: null, mark: 0, drawn: false, back: false};
    const correct = construct ? 'left' : 'right';
    const max = construct ? 55 : 40;
    const ready = s => s.docked && (construct ? s.zero === 'left' && !s.drawn : Boolean(s.zero));
    const dock = s => ({...s, docked: true});
    const choose = zero => s => ({...s, zero});
    const drawRay = s => ({...s, drawn: true, mark: 55});
    const measureBack = s => ({...s, back: !s.back});
    const stage = element(parts.scene, 'div', 'protractor-stage');
    const boardUI = board({...parts, stage}, 358, initial, (g, s, preview) => {
      // Keep pointer coordinates fixed during drag previews. The button
      // animation can use the room freed as the tool approaches the vertex.
      const docking = s.dockAmount ?? Number(s.docked);
      if (!preview || s.dockAmount !== undefined) stage.style.setProperty('--docking', docking);
      const c = mix(parked, vertex, docking);
      const pose = s.pose ?? (s.back ? 125 : 0);
      const scale = svg(g, 'g', pose ? {transform: `rotate(${-pose} ${pair(vertex)})`} : {});
      path(scale, sector(c, r, 0, 180), {fill: soft, 'stroke-width': 1.4});
      ticks(scale, c, r, 0, 180, 14);
      arc(scale, c, 69, 0, 180, {...dashed, 'stroke-width': 1});
      const zeroSide = (s.back || s.pose !== undefined) ? 'right' : s.zero;
      // Put the paired end labels just below the straight edge. The two
      // concentric rows then have room for their graduations and the rays.
      const numbers = svg(g, 'g', {class: 'representation-clear-label'});
      // Keep every degree tick. Leave a clear path for each ray and the
      // moving guide, with both exact readings printed below the tool.
      const directions = construct ? [180] : [0, 40];
      if (s.zero) directions.push(construct ? 180 - s.mark : s.mark);
      for (let d = 0; d <= 180; d += 30) {
        const end = d === 0 || d === 180;
        if (!end && s.docked && directions.some(ray => Math.abs(d + pose - ray) <= 18)) continue;
        for (const [reading, radius, side] of [[d, 87, 'right'], [180 - d, 53, 'left']]) {
          const p = end ? add(polar(c, radius + 6, d), xy(0, 19)) : polar(c, radius, d);
          const at = pose ? polar(c, distance(p, c), angle(c, p) + pose) : p;
          if (reading === 0 && zeroSide === side) {
            stroke(numbers, at, polar(c, radius + 6, d + pose), {stroke: accent, 'stroke-width': 2});
            svg(numbers, 'rect', {x: at.x - 13, y: at.y - 11, width: 26, height: 22,
              fill: 'var(--surface)', stroke: accent, 'stroke-width': 2});
          }
          label(numbers, add(at, xy(0, 4)), end ? `${reading}°` : reading, end ? 14 : 13);
        }
      }
      if (zeroSide === 'right') {
        // At the reversed stop the right zero sits on the former terminal ray;
        // its increasing scale faces the wedge, toward global 180°.
        stroke(scale, c, polar(c, r, 0), {stroke: accent, 'stroke-width': 3});
      } else if (zeroSide === 'left') {
        stroke(scale, c, left, {stroke: accent, 'stroke-width': 3, ...(!construct && dashed)});
      }
      if (!s.docked) {
        target(g, vertex, 12);
        label(g, add(vertex, xy(construct ? 40 : -40, -7)), 'Vertex');
        circle(g, parked, 4);
      }
      const rayStyle = {stroke: accent, 'stroke-width': 3};
      arrow(g, vertex, polar(vertex, r + 8, construct ? 180 : 0), rayStyle, 8);
      const rayAmount = s.rayAmount ?? Number(s.drawn);
      if (!construct || rayAmount > 0) arrow(g, vertex,
        polar(vertex, (r + 9) * (construct ? rayAmount : 1), construct ? 125 : 40), rayStyle, construct ? 8 * rayAmount : 8);
      circle(g, vertex, 3.5);
      if (!s.zero || s.pose !== undefined) g.append(numbers);
      if (s.pose !== undefined) return ['The center stays fixed as the zero swings toward the other ray.'];
      if (s.zero) {
        const d = s.back ? 180 : construct ? 180 - s.mark : s.mark;
        const tick = polar(vertex, r, d);
        if (s.back) {
          label(g, xy(35, vertex.y - 10), '55°', 15);
        } else {
          const outer = construct ? 180 - s.mark : s.mark;
          const start = construct ? 'Start ← left zero' : 'Start → right zero';
          const readings = svg(g, 'g', {class: 'protractor-readings'});
          svgLabel(readings, 160, 235, s.zero === correct ? start : 'Left zero is opposite the ray');
          svgLabel(readings, 160, 257, `Outer · ${outer}° from the right`);
          svgLabel(readings, 160, 279, `Inner · ${180 - outer}° from the left`);
        }
        if (!s.drawn) {
          if (construct || s.mark !== 40) stroke(g, vertex, tick, {stroke: accent, ...dashed});
          stroke(g, tick, gripPoint(d), {stroke: accent, ...dashed});
        }
        g.append(numbers);
        circle(g, tick, 5, {fill: 'var(--surface)', stroke: accent, 'stroke-width': 2.5});
      }
      if (!s.docked) return ['The starting ray points ' + correct + '. The tool is off the vertex.', 'Dock the center before choosing a zero.'];
      if (!s.zero) return ['The center is docked and the tool’s straight edge lies along the starting ray.', `Choose the zero at the ${correct} end of that ray.`];
      if (s.back) return ['The zero now follows the sloping ray. The tick on the leftward ray reads 55° back through the same opening.', '55° clockwise to draw it; 55° counterclockwise to measure back.'];
      if (construct) return s.drawn ? ['The new ray passes through the 55° tick from the left. Measure back to check it.', '55° from left + 125° from right = 180°'] :
        [`The left zero is aligned. The construction marker is ${s.mark}° from it; there is no second ray yet.`,
          s.mark === 55 ? 'Draw through this tick to make the 55° opening.' : 'Move the marker to the worked 55° tick.'];
      if (s.mark < 40) return [`The ${s.zero} zero is selected. The guide is not yet on the sloping ray.`,
        `At the guide: ${s.mark}° from right + ${180 - s.mark}° from left = 180°`];
      return [s.zero === 'right' ? 'The guide meets the ray. The right zero follows the starting ray, so the turn is 40°.' :
        'The guide meets the ray. 140° measures from the opposite baseline, not the named starting ray.',
      'Same tick: 40° from right + 140° from left = 180°'];
    }, (a, b, t) => {
      const docking = a.dockAmount ?? Number(a.docked);
      const pose = a.pose ?? (a.back ? 125 : 0), endPose = b.back ? 125 : 0;
      const ray = a.rayAmount ?? Number(a.drawn);
      if (docking !== Number(b.docked)) return {...a, dockAmount: between(docking, Number(b.docked), t)};
      if (pose !== endPose) return {...b, pose: between(pose, endPose, t)};
      if (ray !== Number(b.drawn)) return {...b, rayAmount: between(ray, Number(b.drawn), t)};
      if (a.mark !== b.mark) return {...b, mark: Math.round(between(a.mark, b.mark, t))};
      return null;
    });
    const {control, drag} = boardUI;
    drag('Drag the protractor center to the vertex', '⊕', s => !s.docked && parked,
      (s, p) => distance(p, vertex) <= 26 ? dock(s) : null);
    drag(construct ? 'Slide the marker toward the 55° tick' : 'Trace the guide up to the sloping ray', '↔',
      s => ready(s) && gripPoint(construct ? 180 - s.mark : s.mark), (s, p) => {
        const d = angle(vertex, p);
        const n = construct ? mod(192 - d, 360) - 12 : mod(d + 12, 360) - 12;
        const radius = distance(vertex, p);
        if (radius < r - 23 || radius > r + 70 || n < -12 || n > max + 12) return null;
        const mark = clamp(Math.round(n), 0, max);
        return {...s, mark};
      });
    control('Dock center on vertex', dock, {enabled: s => !s.docked});
    control('Move tool off vertex', () => initial, {enabled: s => s.docked && !s.drawn});
    const zeroChoices = construct ? parts.actions : boardUI.choices('Choose a protractor scale');
    const zeroGuard = {enabled: s => s.docked && !s.drawn};
    if (!construct) control('Right zero', choose('right'), {...zeroGuard, selected: s => s.zero === 'right'}, zeroChoices);
    control(construct ? 'Mark the left zero' : 'Left zero', choose('left'),
      {...zeroGuard, selected: construct ? undefined : s => s.zero === 'left'}, zeroChoices);
    for (const delta of [-10, -1, 1, 10]) {
      control(`${construct ? 'Marker' : 'Guide'} ${delta < 0 ? '−' : '+'}${Math.abs(delta)}°`,
        s => ({...s, mark: clamp(s.mark + delta, 0, max)}), {
          enabled: s => ready(s) && (delta < 0 ? s.mark > 0 : s.mark < max),
          limit: s => s.drawn ? 'The ray is already drawn.' : !ready(s) ? 'Dock and choose a zero first.' :
            `The ${delta < 0 ? 'first' : 'last'} worked tick is already selected.`,
        });
    }
    if (construct) {
      control('Mark 55°', s => ({...s, mark: 55}), {enabled: s => ready(s) && s.mark < 55});
      control('Draw through 55°', drawRay, {enabled: s => ready(s) && s.mark === 55});
      control('Erase drawn ray', s => ({...s, drawn: false}), {enabled: s => s.drawn && !s.back});
      control('Measure back', measureBack, {enabled: s => s.drawn && !s.back, limit: s => s.back ? 'Already measuring back.' : 'Draw the ray first.'});
      control('Return to left zero', measureBack, {enabled: s => s.back, limit: 'The tool is not in the measure-back position.'});
    } else {
      control('Guide to the sloping ray', s => ({...s, mark: 40}), {enabled: s => ready(s) && s.mark < 40});
    }
    return boardUI.start();
  }

  function endpoints(parts) {
    const left = xy(90, 75), right = xy(230, 75), cropL = xy(39, 75), cropR = xy(281, 75);
    const modes = [null, ['dot', 'dot'], ['dot', 'arrow'], ['arrow', 'dot'], ['arrow', 'arrow']];
    const names = ['Point A', 'Segment AB', 'Ray from A through B', 'Ray from B through A', 'Line through A and B'];
    const counts = ['A marks one position.', 'Two endpoints; stops at both.', 'One endpoint at A; continues past B.',
      'One endpoint at B; continues past A.', 'No endpoints; continues both ways.'];
    const boardUI = board(parts, 111, {mode: 0}, (g, {mode}) => {
      const ends = modes[mode];
      if (!ends) circle(g, left, 5);
      else {
        stroke(g, left, right);
        [[left, cropL], [right, cropR]].forEach(([p, crop], i) => {
          if (ends[i] === 'dot') circle(g, p, 5);
          else {
            arrow(g, p, crop);
            // A label marks a position passed by the carrier, not a stop.
            stroke(g, add(p, xy(0, -5)), add(p, xy(0, 5)), {'stroke-width': 1});
          }
        });
      }
      label(g, add(left, xy(0, -24)), 'A');
      if (ends) label(g, add(right, xy(0, -24)), 'B');
      return [names[mode], counts[mode]];
    });
    const choices = boardUI.choices('Choose what to draw');
    names.forEach((name, mode) => boardUI.control(name, () => ({mode}), {selected: s => s.mode === mode}, choices));
    return boardUI.start();
  }

  function extensions(parts, rectangle) {
    // Uniform rescalings of the two authored outlines, not new test shapes.
    const P = rectangle ? [xy(72, 50), xy(248, 50), xy(248, 138), xy(72, 138)] :
      [xy(67, 144), xy(256, 144), xy(199.3, 59.4), xy(67, 59.4)];
    const sides = {AB: [0, 1], BC: [1, 2], DC: [3, 2], AD: [0, 3]};
    const pairs = rectangle ? [['AB', 'DC'], ['AD', 'BC'], ['AB', 'AD'], ['AB', 'BC'], ['DC', 'AD'], ['DC', 'BC']] :
      [['AB', 'DC'], ['AB', 'AD'], ['DC', 'AD']];
    const diagramScene = rectangle ? element(parts.scene, 'div', '') : parts.scene;
    const table = rectangle && element(parts.scene, 'table', '');
    if (table) {
      const cell = (row, tag, text) => {
        const node = element(row, tag, '', text);
        // Let long words shrink the table's minimum width at large text sizes.
        node.style.overflowWrap = 'anywhere';
        return node;
      };
      const row = element(element(table, 'thead', ''), 'tr', '');
      for (const text of ['Has parallel sides', 'Has perpendicular sides']) {
        cell(row, 'th', text).scope = 'col';
      }
      const membership = element(element(table, 'tbody', ''), 'tr', '');
      cell(membership, 'td', 'Yes: 2 opposite pairs');
      cell(membership, 'td', 'Yes: 4 neighboring pairs');
    }
    const boardUI = board({...parts, scene: diagramScene}, 207, {pairIndex: 0, extended: false}, (g, s) => {
      const names = pairs[s.pairIndex];
      const selected = names.map(name => sides[name]);
      const parallel = selected[0].every(i => !selected[1].includes(i));
      polygon(g, P, {'stroke-width': 1.7});
      for (const [i, j] of selected) {
        const a = P[i], b = P[j];
        stroke(g, a, b, {stroke: accent, 'stroke-width': 4});
        const t = s.extension ?? Number(s.extended);
        if (t > 0) {
          const tips = a.y === b.y ? [xy(29, a.y), xy(291, b.y)] :
            [xy(a.x, a.y < b.y ? 22 : 178), xy(b.x, b.y < a.y ? 22 : 178)];
          for (const [index, p] of [a, b].entries()) {
            arrow(g, p, mix(p, tips[index], t), dashed, 10 * t);
          }
        }
      }
      if (!parallel) {
        const i = selected[0].find(j => selected[1].includes(j));
        const [u, v] = selected.map(side => unit(sub(P[side.find(j => j !== i)], P[i])));
        square(g, P[i], u, v);
      }
      P.forEach((p, i) => {
        circle(g, p, 3.5);
        const dx = i === 0 || i === 3 ? -17 : 17;
        const dy = p.y === Math.min(...P.map(q => q.y)) ? -12 : 21;
        label(g, add(p, xy(dx, dy)), 'ABCD'[i]);
      });
      return [`${names.join(' and ')} ${parallel ? 'run in parallel' : 'meet at a right angle'}. ` +
        (s.extended ? 'Dashed arrows continue both supporting lines.' : 'Only the original sides are shown.'),
      parallel ? 'The supporting lines stay the same distance apart.' : 'The supporting lines meet at 90°.'];
    }, (a, b, t) => a.pairIndex === b.pairIndex && (a.extension ?? Number(a.extended)) !== Number(b.extended) ?
      {...b, extension: between(a.extension ?? Number(a.extended), Number(b.extended), t)} : null);
    const choices = boardUI.choices('Choose a side pair');
    pairs.forEach((names, pairIndex) => boardUI.control(names.join(' and '), s => ({...s, pairIndex}),
      {selected: s => s.pairIndex === pairIndex}, choices));
    for (const extended of [true, false]) boardUI.control(extended ? 'Extend both sides' : 'Retract extensions', s => ({...s, extended}),
      {enabled: s => s.extended !== extended});
    return boardUI.start();
  }

  function changeRadius(parts) {
    const c = xy(157, 170), radii = [54, 81, 108], names = ['r', '3r/2', '2r'], arm = 137;
    const boardUI = board(parts, 317, {size: 0, turn: 90}, (g, {size, turn, radius}) => {
      const r = radius ?? radii[size];
      circle(g, c, r, {fill: 'none', stroke: ink, 'stroke-width': 1.5});
      stroke(g, c, polar(c, 108, -90), {...dashed, 'stroke-width': 1.4});
      stroke(g, c, polar(c, r, -90), {stroke: accent, 'stroke-width': 2});
      radii.forEach(radius => target(g, polar(c, radius, -90), 6));
      arc(g, c, radii[0], 0, turn, {...dashed, 'stroke-width': 3});
      path(g, sector(c, r, 0, turn), {fill: soft, stroke: 'none', 'fill-opacity': .58});
      if (size) arc(g, c, radii[0], 0, turn, {...dashed, 'stroke-width': 2.7});
      arc(g, c, r, 0, turn, {stroke: accent, 'stroke-width': 3});
      ticks(g, c, r, 0, turn, 8);
      for (const d of [0, turn]) {
        arrow(g, c, polar(c, r + 11, d), {stroke: accent, 'stroke-width': 2.4}, 8);
        circle(g, polar(c, r, d), 3.6, {fill: 'var(--surface)', stroke: ink});
      }
      for (const d of [40, 90]) target(g, polar(c, arm, d), 8);
      stroke(g, polar(c, r + 11, turn), polar(c, arm, turn), dashed);
      circle(g, c, 4);
      label(g, xy(58, 303), 'Radius stops', 15);
      label(g, polar(c, r + 20, -17), '0°', 14);
      label(g, xy(248, 274), `Turn ${turn}°`, 15);
      return [`Radius ${names[size]}. The rays enclose ${turn} one-degree intervals.` +
        (size ? ' The solid arc is longer than the dashed reference arc, but both span the same turn.' : ''),
      turn === 90 ? '90° / 360° = 1/4 of either circle' : '40° / 360° = 1/9 of either circle'];
    }, (a, b, t) => a.turn === b.turn && (a.radius ?? radii[a.size]) !== radii[b.size] ?
      {...b, radius: between(a.radius ?? radii[a.size], radii[b.size], t)} : null);
    boardUI.drag('Move the radius tab along the vertical track below the vertex', '↕', s => polar(c, radii[s.size], -90), (s, p) => {
      const d = p.y - c.y;
      if (Math.abs(p.x - c.x) > 29 || d < 39 || d > 129) return null;
      return {...s, size: clamp(Math.round((d - radii[0]) / 27), 0, 2)};
    });
    boardUI.drag('Sweep the angle tab between the 40° and 90° stops', '↶', s => polar(c, arm, s.turn), (s, p) => {
      const d = angle(c, p);
      return Math.abs(distance(c, p) - arm) <= 34 && d >= 25 && d <= 107 ? {...s, turn: d < 65 ? 40 : 90} : null;
    });
    for (const delta of [-1, 1]) boardUI.control(delta < 0 ? 'Smaller radius' : 'Larger radius', s => ({...s, size: s.size + delta}), {
      enabled: s => delta < 0 ? s.size > 0 : s.size < 2, limit: delta < 0 ? 'Already at the reference radius.' : 'Already at twice the reference radius.',
    });
    const choices = boardUI.choices('Choose an opening');
    for (const turn of [40, 90]) boardUI.control(`Turn to ${turn}°`, s => ({...s, turn}), {selected: s => s.turn === turn}, choices);
    return boardUI.start();
  }

  function divideTurn(parts) {
    const c = xy(72, 222), r = 119, arm = 163;
    const boardUI = board(parts, 259, {k: 32}, (g, {k}) => {
      path(g, sector(c, r, 0, k), {fill: soft, stroke: 'none'});
      path(g, sector(c, r, k, 90), {fill: rule, stroke: 'none'});
      arc(g, c, r, 0, k, {stroke: accent, 'stroke-width': 3});
      arc(g, c, r, k, 90, {stroke: accent, 'stroke-width': 3, ...dashed});
      ticks(g, c, r, 0, 90, 10);
      for (const d of [0, 90]) arrow(g, c, polar(c, r + 15, d));
      arrow(g, c, polar(c, r + 15, k), {stroke: accent, 'stroke-width': 2.6});
      stroke(g, polar(c, r + 15, k), polar(c, arm, k), dashed);
      circle(g, c, 4);
      label(g, xy(152, 247), '0°');
      label(g, xy(41, 141), '90°');
      label(g, xy(244, 82), `Split at ${k}°`, 15);
      label(g, xy(244, 104), `${k}° + ${90 - k}°`, 15);
      return [`The dividing ray is at ${k}°. The solid arc is ${k}° and the dashed arc is ${90 - k}°.${k === 1 || k === 89 ? ' This is the last stop in that direction: both parts stay open.' : ''}`,
        `${k}° + ${90 - k}° = 90°. Only the dividing ray is shared.`];
    });
    boardUI.drag('Sweep the dividing ray inside the right angle', '↶', s => polar(c, arm, s.k), (s, p) => {
      const d = angle(c, p);
      return distance(c, p) >= 75 && distance(c, p) <= arm + 45 && d >= -10 && d <= 100 ?
        {k: clamp(Math.round(d), 1, 89)} : null;
    });
    for (const delta of [-10, -1, 1, 10]) boardUI.control(`Divider ${delta < 0 ? '−' : '+'}${Math.abs(delta)}°`,
      s => ({k: clamp(s.k + delta, 1, 89)}), {enabled: s => delta < 0 ? s.k > 1 : s.k < 89,
        limit: delta < 0 ? 'At 1°. Both parts must stay open.' : 'At 89°. Both parts must stay open.'});
    return boardUI.start();
  }

  function camera(parts) {
    const c = xy(76, 227), solid = 74, moving = 101, union = 121, story = 150, arm = 178;
    const clipId = `angles-overlap-${++clipSerial}`;
    const boardUI = board(parts, 311, {s: 25}, (g, {s}) => {
      const end = s + 40;
      if (s < 40) {
        const clip = svg(svg(g, 'defs', {}), 'clipPath', {id: clipId});
        path(clip, sector(c, moving, s, 40), {fill: ink, stroke: 'none'});
        const hatch = svg(g, 'g', {'clip-path': `url(#${clipId})`});
        for (let x = 10; x < 230; x += 7) stroke(hatch, xy(x, 228), xy(x + 102, 125), {'stroke-width': 1});
      }
      const stops = [[0, solid], [40, solid], [s, moving], [end, moving]];
      for (const [d, r] of stops) {
        stroke(g, c, polar(c, r, d), r === moving ? dashed : {});
        circle(g, polar(c, r, d), 3.5, {fill: 'var(--surface)', stroke: ink, 'stroke-width': 2});
      }
      arc(g, c, solid, 0, 40, {'stroke-width': 3});
      arc(g, c, moving, s, end, {'stroke-width': 3, ...dashed});
      arc(g, c, union, 0, end, {stroke: accent, 'stroke-width': 2.5});
      for (const d of [0, end]) stroke(g, polar(c, union - 5, d), polar(c, union + 5, d), {stroke: accent});
      arc(g, c, story, 0, 65, {'stroke-dasharray': '2 4', 'stroke-width': 1.8});
      for (const d of [0, 25, 65]) stroke(g, polar(c, story - 6, d), polar(c, story + 6, d));
      label(g, xy(160, 299), 'Dotted story pan: 0° → 25° → 65°', 15);
      label(g, xy(44, 174), '40° solid', 13);
      label(g, xy(145, 250), '0°', 13);
      label(g, xy(160, 271), `Dashed: ${s}° → ${end}°`, 15);
      stroke(g, polar(c, union + 6, end), polar(c, arm, end), dashed);
      circle(g, c, 4);
      return [`Solid 0° to 40°; dashed ${s}° to ${end}°. ` + (s === 40 ? 'They touch at 40° but share no intervals.' :
        s === 0 ? 'They cover the very same 40 intervals.' : `The hatching marks the shared ${40 - s}° from ${s}° to 40°.`) +
        ` The bracket shows ${end}° of combined coverage. The dotted story pan remains 65°.`,
      `40° + 40° − ${40 - s}° = ${end}° of coverage`];
    });
    boardUI.drag('Slide the end of the dashed reading; both endpoints move together', '↶', s => polar(c, arm, s.s + 40), (s, p) => {
      const d = angle(c, p);
      return d >= 30 && d <= 92 && Math.abs(distance(c, p) - arm) <= 63 ? {s: clamp(Math.round(d) - 40, 0, 40)} : null;
    });
    for (const delta of [-1, 1]) boardUI.control(`Dashed reading ${delta < 0 ? '−' : '+'}1°`, s => ({s: s.s + delta}),
      {enabled: s => delta < 0 ? s.s > 0 : s.s < 40, limit: delta < 0 ? 'The readings already coincide.' : 'The readings are already adjacent.'});
    const choices = boardUI.choices('Compare arrangements');
    boardUI.control('Adjacent readings', () => ({s: 40}), {selected: s => s.s === 40}, choices);
    boardUI.control('Worked overlap', () => ({s: 25}), {selected: s => s.s === 25}, choices);
    return boardUI.start();
  }

  const letters = 'ABCD';
  const rectangleAt = (top, step) => [top, add(top, xy(4 * step, 0)), add(top, xy(4 * step, 2 * step)), add(top, xy(0, 2 * step))];
  const outside = [xy(-14, -9), xy(14, -9), xy(14, 16), xy(-14, 16)];

  function reflection(parts, diagonal) {
    const P = rectangleAt(xy(62, 53), 46);
    const [A, B, C, D] = P;
    const axes = {
      H: {name: 'Horizontal midline', a: mid(A, D), b: mid(B, C), half: [A, B, mid(B, C), mid(A, D)],
        landing: [3, 2, 1, 0]},
      V: {name: 'Vertical midline', a: mid(A, B), b: mid(C, D), half: [A, mid(A, B), mid(C, D), D],
        landing: [1, 0, 3, 2]},
      AC: {name: 'Diagonal AC', a: A, b: C, half: [A, B, C]},
    };
    function foot(p, {a, b}) {
      const u = unit(sub(b, a));
      return add(a, mul(u, dot(sub(p, a), u)));
    }
    const reflect = (p, axis) => sub(mul(foot(p, axis), 2), p);
    const boardUI = board(parts, diagonal ? 224 : 182, {axis: diagonal ? 'AC' : 'H', folded: false, corner: diagonal ? 1 : 0}, (g, s) => {
      const axis = axes[s.axis];
      const p = P[s.corner], f = foot(p, axis), q = reflect(p, axis);
      const neighbors = [(s.corner + 3) % 4, (s.corner + 1) % 4];
      const fold = s.foldProgress ?? Number(s.folded);
      const project = p => mix(p, reflect(p, axis), fold);
      polygon(g, P);
      // Always move the half containing the selected corner.
      const movingHalf = axis.half.includes(p) ? axis.half : axis.half.map(point => reflect(point, axis));
      polygon(g, movingHalf.map(project), {fill: soft, 'fill-opacity': .85, stroke: accent,
        'stroke-width': 2, ...(fold === 1 ? dashed : {})});
      polygon(g, P);
      stroke(g, axis.a, axis.b, {stroke: accent, ...dashed, 'stroke-width': 2});
      if (s.foldProgress !== undefined) {
        const point = project(p);
        neighbors.forEach(i => stroke(g, point, project(P[i]), {stroke: accent, 'stroke-width': 3}));
        circle(g, point, 5, {fill: 'var(--surface)', stroke: accent, 'stroke-width': 2.5});
      } else if (s.folded) {
        for (const [i, side] of neighbors.entries()) {
          stroke(g, p, P[side], {stroke: accent, 'stroke-width': 5, 'stroke-opacity': .38});
          const edge = reflect(P[side], axis);
          stroke(g, q, edge, {stroke: accent, ...dashed, 'stroke-width': 3});
          // Match one mark to one and two to two: source edge ↔ reflected edge.
          for (const [start, finish] of [[p, P[side]], [q, edge]]) {
            const u = unit(sub(finish, start)), n = normal(u);
            for (const offset of i ? [-3, 3] : [0]) {
              const t = add(mid(start, finish), mul(u, offset));
              stroke(g, add(t, mul(n, -5)), add(t, mul(n, 5)), {stroke: accent});
            }
          }
        }
        arrow(g, p, q, dashed, 8);
        const u = unit(sub(axis.b, axis.a)), v = unit(sub(p, f));
        square(g, f, u, v);
        for (const t of [mid(p, f), mid(f, q)]) stroke(g, add(t, mul(u, -5)), add(t, mul(u, 5)), {'stroke-width': 2.4});
        circle(g, f, 3);
        if (diagonal) label(g, add(f, xy(-17, 13)), 'P', 14);
      } else {
        for (const side of neighbors) stroke(g, p, P[side], {stroke: accent, 'stroke-width': 3.5});
        stroke(g, p, f, dashed);
        square(g, f, unit(sub(axis.b, axis.a)), unit(sub(p, f)));
        circle(g, f, 3);
        if (diagonal) label(g, add(f, xy(-17, 13)), 'P', 14);
      }
      P.forEach((p, i) => {
        circle(g, p, 3.5);
        label(g, add(p, outside[i]), letters[i]);
      });
      circle(g, p, 7, {fill: 'none', stroke: accent, 'stroke-width': 2});
      if (s.folded && s.foldProgress === undefined) {
        circle(g, q, 5, {fill: 'var(--surface)', stroke: accent, 'stroke-width': 2.5});
        if (diagonal) label(g, add(q, xy(-16, 16)), 'B′');
      }
      const from = letters[s.corner];
      if (!s.folded) return [`${axis.name}. Unfolded; tracing ${from} and its two edges.`, 'Will the shaded half match the other half?'];
      if (diagonal) return ['A and C stay fixed. B lands at B′, below the rectangle; the two marked edges miss the outline.',
        'BP = PB′ and BB′ meets AC at 90°. Equal areas do not make a matching fold.'];
      const to = axis.landing[s.corner];
      const lands = neighbors.map(i => `${from}${letters[i]} → ${letters[to]}${letters[axis.landing[i]]}`);
      return [`${axis.name}. ${from} lands on ${letters[to]} at the same perpendicular distance. Both edges match.`,
        `${lands.join(' · ')}. The whole boundary matches.`];
    }, (a, b, t) => a.axis === b.axis && a.corner === b.corner && (a.foldProgress ?? Number(a.folded)) !== Number(b.folded) ?
      {...b, foldProgress: between(a.foldProgress ?? Number(a.folded), Number(b.folded), t)} : null);
    if (!diagonal) {
      const creases = boardUI.choices('Choose a crease');
      for (const key of ['H', 'V']) boardUI.control(axes[key].name, s => ({...s, axis: key}), {
        selected: s => s.axis === key, enabled: s => !s.folded,
      }, creases);
      const corners = boardUI.choices('Choose a corner to track');
      for (const corner of [0, 1, 2, 3]) boardUI.control(`Corner ${letters[corner]}`, s => ({...s, corner}),
        {selected: s => s.corner === corner}, corners);
    }
    for (const value of [true, false]) boardUI.control(value ? 'Fold shaded half' : 'Unfold shaded half',
      s => ({...s, folded: value}), {enabled: s => s.folded !== value});
    return boardUI.start();
  }

  function halfTurn(parts) {
    const c = xy(160, 163), P = rectangleAt(xy(76, 121), 42);
    const [A, B, C, D] = P, r = 134, startAngle = angle(c, B);
    const boardUI = board(parts, 332, {turn: 0}, (g, {turn}, preview) => {
      polygon(g, [A, C, D], {'stroke-width': 3});
      polygon(g, [A, B, C], {...dashed});
      arc(g, c, r, startAngle, startAngle - 180, dashed);
      for (const d of [startAngle, startAngle - 180]) target(g, polar(c, r, d), 12);
      const [from, to] = turn > 90 ? [-69, -62] : [-62, -69];
      arrow(g, polar(c, r, from), polar(c, r, to), {}, 8);
      const positions = [A, B, C].map(p => turn === 0 ? p : turn === 180 ? sub(mul(c, 2), p) :
        polar(c, distance(c, p), angle(c, p) - turn));
      polygon(g, positions, {fill: soft, 'fill-opacity': .8, stroke: accent, 'stroke-width': 2.5});
      stroke(g, positions[1], polar(c, r, startAngle - turn), {stroke: accent, ...dashed});
      const names = [xy(-14, -9), xy(-16, -15), xy(15, 18), xy(17, 21)];
      P.forEach((p, i) => label(g, add(p, names[i]), letters[i]));
      // Put each moving name halfway to the incenter so it clears both sides.
      const [a, b, d] = positions;
      const radius = (distance(a,b) + distance(b,d) - distance(a,d)) / 2;
      const center = add(b, mul(add(unit(sub(a,b)), unit(sub(d,b))), radius));
      positions.forEach((p, i) => {
        circle(g, p, 4);
        label(g, add(mid(p, center), xy(0, 5)), `${letters[i]}′`, 14);
      });
      circle(g, c, 5, {fill: 'var(--surface)', stroke: ink, 'stroke-width': 2.3});
      return preview ? [`Turning ${Math.round(turn)}° around the fixed center.`] : turn ?
        ['The turned triangle covers ACD. Unlike the fold, the turn swaps the endpoints of AC.',
          'A → C · B → D · C → A. Both triangles cover 4 square units.'] :
        ['Triangle ABC is in its starting position. The outlined triangle ACD waits across the diagonal.',
          'Move the marked B corner halfway around the fixed midpoint.'];
    }, (a, b, t) => a.turn !== b.turn ? {turn: between(a.turn, b.turn, t)} : null);
    // Constrain the sweep to one semicircle, but only accept a release near the opposite end.
    boardUI.drag('Sweep corner B to the opposite ring', '↻', s => polar(c, r, startAngle - s.turn), (s, p) => {
      if (Math.abs(distance(c, p) - r) > 33) return null;
      const d = mod(startAngle + 25 - angle(c, p), 360) - 25;
      if (d > 205) return null;
      return {turn: clamp(d, 0, 180)};
    }, (s, next) => Math.abs(next.turn - (180 - s.turn)) <= 14 ? {turn: 180 - s.turn} : null);
    boardUI.control('Turn 180° about the center', () => ({turn: 180}), {enabled: s => s.turn === 0});
    boardUI.control('Turn back', () => ({turn: 0}), {enabled: s => s.turn === 180});
    return boardUI.start();
  }

  return {
    'dock-and-read-a-two-scale-protractor-opening': {title: 'Dock and read the protractor',
      instruction: 'Why does one tick show two readings? Dock the center on the vertex. Follow the starting ray to its zero, then sweep the guide to the sloping ray.',
      setup: parts => protractor(parts, false)},
    'dock-and-read-a-two-scale-protractor-construct-and-check': {title: 'Build and check a 55° turn',
      instruction: 'Can you draw a 55° turn starting at the left ray? Dock the tool, mark the left zero and find 55°. Draw through the mark, then measure back from the new ray.',
      setup: parts => protractor(parts, true)},
    'points-endpoints-and-continuation': {title: 'Stop here or keep going?',
      instruction: 'Which drawings stop at A or B? Choose a point, segment, ray or line. A dot marks a stopped end; an arrow shows that the stroke keeps going.', setup: endpoints},
    'extend-and-compare-side-directions-right-trapezoid': {title: 'Extend the trapezoid’s sides',
      instruction: 'Choose a pair of sides, then extend them. Do the dashed lines stay apart or meet at a square corner?', setup: parts => extensions(parts, false)},
    'change-radius-not-the-turn': {title: 'Change the radius, not the turn',
      instruction: 'Can the arc get longer without changing the angle? Move the radius handle below the center or use the radius buttons. Change the ray separately to compare.', setup: changeRadius},
    'split-a-fixed-angle-into-adjacent-parts': {title: 'Sweep the dividing ray',
      instruction: 'Sweep the curved tab between the fixed rays, or use the Divider buttons. As one part opens, what happens to the other part?', setup: divideTurn},
    'sweep-overlapping-angle-readings': {title: 'Slide one camera reading',
      instruction: 'Sweep the curved tab to move the whole dashed reading, or use the Dashed reading buttons. Watch the shared hatching and the bracket for combined coverage. The dotted story pan stays put.', setup: camera},
    'extend-and-compare-side-directions-near-miss-and-rectangle': {title: 'Check both rectangle properties',
      instruction: 'Why does a rectangle belong on both lists? Choose and extend an opposite pair; compare with two sides that share a corner.', setup: parts => extensions(parts, true)},
    'reflect-a-boundary-across-a-crease-rectangle-midlines': {title: 'Fold on either midline',
      instruction: 'Which edges line up when you fold the rectangle? Choose a crease and a corner to track, then fold. Unfold to try the other crease.', setup: parts => reflection(parts, false)},
    'reflect-a-boundary-across-a-crease-rectangle-diagonal': {title: 'See where the diagonal fold lands',
      instruction: 'The diagonal makes equal halves. Does folding on it make the edges match? Follow B and both marked edges.', setup: parts => reflection(parts, true)},
    'half-turn-the-diagonal-half': {title: 'Turn the half instead of folding it',
      instruction: 'Will the two halves match if you turn instead of fold? Sweep the handle linked to B to the opposite ring, or use the 180° action. Look for A, B and C.', setup: halfTurn},
  };
}
