const ink = 'var(--ink)';
const paper = 'var(--surface)';
const soft = 'var(--soft)';
const accent = 'var(--action-ink)';
const dashed = {'stroke-dasharray': '5 4'};
const sequence = (n, make) => Array.from({length: n}, (_, i) => make(i));
const near = (p, q, dx, dy) => Math.abs(p.x - q.x) <= dx && Math.abs(p.y - q.y) <= dy;
const pos = (x, y) => ({x, y});

function board(ui, parts, kind, height) {
  const {frame, art, point, place} = ui.diagram(parts.scene, `additive-${kind}`, height);
  const drawing = ui.svg(art, 'g', {'pointer-events': 'none'});
  let parent = drawing;
  const pieces = new Map(), motions = new Set();
  let changed = false;
  const syncReset = () => parts.setResetAvailable(changed || motions.size > 0);
  function available(state) { changed = state; syncReset(); }
  function settle() {
    for (const pending of motions) pending.cancel();
    motions.clear(); syncReset();
  }
  const shape = (tag, attributes) => ui.svg(parent, tag, attributes);
  function piece(id, x, y, build) {
    let node = pieces.get(id);
    if (!node) {
      node = ui.svg(drawing, 'g', {'data-piece': id}); pieces.set(id, node);
      parent = node; build(); parent = drawing;
    } else drawing.append(node);
    node.setAttribute('transform', `translate(${x} ${y})`);
    return node;
  }
  // Snapshot the currently displayed positions (including interrupted motion),
  // then commit endpoints once. The same unit nodes are used for previews too.
  function animate(render) {
    const inverse = art.getScreenCTM()?.inverse();
    const moving = inverse && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const before = new Map();
    for (const node of pieces.values()) {
      if (moving && node.isConnected) before.set(node, inverse.multiply(node.getScreenCTM()));
    }
    settle(); render();
    for (const [node, from] of before) {
      if (!node.isConnected) continue;
      const to = inverse.multiply(node.getScreenCTM());
      if (Math.abs(from.e-to.e) + Math.abs(from.f-to.f) < .1) continue;
      const pending = node.animate([{transform:`translate(${from.e}px,${from.f}px)`}, {transform:`translate(${to.e}px,${to.f}px)`}],
        {duration:320,easing:'ease-out'});
      motions.add(pending);
      pending.onfinish = () => { motions.delete(pending); syncReset(); };
    }
    syncReset();
  }
  const box = (x, y, width, height, attrs) => shape('rect', {x, y, width, height, fill: paper, stroke: ink, ...attrs});
  const line = (x1, y1, x2, y2, attrs) => shape('line', {x1, y1, x2, y2, stroke: ink, ...attrs});
  const label = (x, y, text, size = 16) => {
    const node = ui.svgLabel(parent, x, y, text);
    if (size !== 16) node.style.fontSize = `${size}px`;
    return node;
  };
  function bracket(a, b, y, attrs) {
    return shape('path', {d: `M ${a} ${y + 6} V ${y} H ${b} V ${y + 6}`, fill: 'none', stroke: ink, ...attrs});
  }
  function counter(p, mark, attrs) {
    shape('circle', {cx: p.x, cy: p.y, r: 15, fill: soft, stroke: ink, 'stroke-width': 2, ...attrs});
    if (mark) label(p.x, p.y + 5, mark);
  }
  // A strip's subdivision lines stay attached to the same equal units during a drag.
  function strip(x, y, n, unit, h, attrs, striped = false) {
    box(x, y, n * unit, h, {fill: soft, ...attrs});
    for (let i = 1; i < n; i++) line(x + unit * i, y, x + unit * i, y + h, {'stroke-opacity': .5});
    if (striped) for (let i = 0; i < n; i++) line(x + unit * i + 1, y + h - 2, x + unit * (i + 1) - 1, y + 2);
  }
  const draw = () => drawing.replaceChildren();
  // HTML hit areas keep their CSS-pixel minimum even when the SVG scales down.
  // touch-action belongs on the actual draggable area, not on the whole board.
  function hit(name) {
    const node = ui.element(frame, 'span');
    ui.setAttributes(node, {'aria-hidden': 'true', 'data-handle': name});
    Object.assign(node.style, {position: 'absolute', left: 'var(--grip-x)', top: 'var(--grip-y)',
      transform: 'translate(-50%, -50%)', minWidth: '48px', minHeight: '48px'});
    return node;
  }
  function area(node, p, w, h, enabled = true) {
    place(node, p.x, p.y);
    node.style.width = `${w / 3.2}%`;
    node.style.height = `${100 * h / height}%`;
    node.hidden = !enabled;
  }
  const say = (message = `${parts.current.textContent} ${parts.equation.textContent}`) => { parts.status.textContent = message; };
  function read(state, equation) {
    parts.current.textContent = state;
    parts.equation.textContent = equation;
  }
  const limit = (node, unavailable) => node.setAttribute('aria-disabled', String(Boolean(unavailable)));
  function choices(name) {
    const group = ui.element(parts.scene, 'div', 'representation-actions');
    ui.setAttributes(group, {role:'group', 'aria-label':name});
    parts.scene.prepend(group);
    return group;
  }
  function control(name, title, fn, group = parts.actions) {
    const button = ui.button(group, name, title);
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      ui.interrupt(frame); fn();
    });
    return button;
  }
  function reset(fn) {
    return () => {
      ui.interrupt(frame);
      settle(); fn(); say(`Reset. ${parts.current.textContent} ${parts.equation.textContent}`);
    };
  }
  // Hit areas stay in place during pointer capture; only the drawing layer is replaced.
  function drag(handle, anchor, target, preview, commit, restore, hint) {
    const motion = (s, event) => {
      const raw = point(event);
      const p = pos(s.anchor.x + raw.x - s.start.x, s.anchor.y + raw.y - s.start.y);
      return {p, to: ui.contains(ui.bounds(frame), event.clientX, event.clientY) ? target(p, raw, s) : null};
    };
    ui.grip(handle, event => {
      settle();
      return {anchor: anchor(), start: point(event)};
    }, [frame], {
      preview(s, event, moved) {
        if (moved) {
          const {p, to} = motion(s, event);
          parts.describePreview(preview(p, to));
        } else parts.describePreview(hint);
      },
      clear() { restore(); parts.describePreview(''); },
      finish(s, event, moved) {
        if (moved) {
          const {to} = motion(s, event);
          if (to != null) commit(to);
          else {
            const message = 'No move. Keep the object on the model or use a named action.';
            if (!parts.current.textContent.startsWith(message)) parts.current.textContent = `${message} ${parts.current.textContent}`;
            available(true);
            say();
          }
        }
        return false;
      },
    });
  }
  const bounded = (p, mx = 19, my = 20) => pos(ui.clamp(p.x, mx, 320 - mx), ui.clamp(p.y, my, height - my));
  return {shape, box, line, label, bracket, counter, strip, draw, piece, animate, hit, area, say, read, control, limit, choices, available, settle, reset, drag, bounded};
}

// These two alternatives share one lesson marker and keep independent state.
function alternateSubview(scene, otherKey) {
  const root = scene.closest('.representation');
  const opener = root?.querySelector('.representation-open');
  opener?.addEventListener('click', () => {
    if (opener.getAttribute('aria-expanded') !== 'false') return;
    const peer = Array.from(root.parentNode?.children ?? []).find(node => node.dataset.representationKey === `additive/${otherKey}`);
    const other = peer?.querySelector('.representation-open');
    if (other?.getAttribute('aria-expanded') !== 'true') return;
    if (peer.querySelector('.representation-panel')?.contains(opener.ownerDocument.activeElement)) opener.focus({preventScroll: true});
    other.click(); // Let the native disclosure cancel any active grip and update its ARIA state.
  });
}

// Location graphs share the same cells, outlines and identity-preserving move.
function tenFrame(ui, parts, mode) {
  const fill = mode === 'fill', beyond = mode === 'beyond';
  if (fill) alternateSubview(parts.scene, 'number-rack-prefix');
  const c = board(ui, parts, 'frame', fill ? 363 : beyond ? 357 : 263);
  const cells = (y, n = 10) => sequence(n, i => pos(52 + (i % 5) * 54, y + Math.floor(i / 5) * 50));
  const first = cells(fill ? 258 : 59), second = cells(195);
  const source = fill ? [...cells(58, 5), pos(52, 113), pos(106, 113), ...cells(181, 3)] :
    beyond ? [pos(106, 294), pos(240, 294)] : [...cells(182, 3), ...cells(232, 3)];
  const pieces = (fill ? [...'ABCDEFG', '•', '•', '•'] : beyond ? ['+'] : ['/', '×']).map((mark, i) => ({
    id: fill ? i < 7 ? mark : `reserve ${i - 6}` : beyond ? 'extra' : i === 0 ? 'striped b' : 'crossed b',
    mark, home: source[i], cell: (beyond ? second : first)[fill || beyond ? i : i + 8],
  }));
  let where;
  const spot = (i, place) => place === 1 ? pieces[i].cell : place === 2 ? source[1] : pieces[i].home;
  const handles = pieces.map(({id}) => c.hit(id));
  const cellBox = p => c.box(p.x - 27, p.y - 25, 54, 50, {fill: 'none'});
  const outline = (p, attrs) => c.shape('circle', {cx: p.x, cy: p.y, r: 18, fill: paper, stroke: accent, ...dashed, ...attrs});
  const staticFrame = first.slice(0, beyond ? 10 : fill ? 0 : 8);
  function allowed(i) {
    if (beyond) return [0, 1, 2].filter(j => j !== where[i] && !(where[i] === 2 && j === 1));
    if (!fill) return [1 - where[i]];
    if (where[i] === 1) return where[i + 1] === 1 ? [] : [0];
    return i === 0 || where[i - 1] === 1 ? [1] : [];
  }
  function draw(dragging = -1, p, target) {
    c.draw();
    if (fill) {
      c.label(160, 19, 'Five-frame and two beside');
      source.slice(0, 5).forEach(q => cellBox(q));
      c.label(160, 148, 'Reserve counters');
      c.label(160, 225, 'Ten-frame');
    } else {
      c.label(160, 20, beyond ? 'First frame' : 'Ten-frame');
      if (beyond) {
        c.label(160, 157, 'Second frame');
        second.forEach(q => cellBox(q));
        c.label(106, 337, 'Beside frames');
        c.label(240, 337, 'Off the tray');
        c.line(175, 276, 175, 338, dashed);
      } else c.label(160, 148, 'Six start beside the frame');
    }
    first.forEach(q => cellBox(q));
    pieces.forEach(({home}) => outline(home));
    if (beyond) outline(source[1]);
    pieces.forEach(({mark, cell}, i) => {
      if (where[i] !== 1 || dragging === i) {
        const next = allowed(i).includes(1);
        c.shape('circle', {cx: cell.x, cy: cell.y, r: next ? 8 : 4, fill: 'none', stroke: next ? accent : ink,
          'stroke-width':next ? 2 : 1, 'stroke-dasharray':next ? '3 2' : 'none'});
        if (!beyond && !fill) c.label(cell.x, cell.y + 14, mark, 13);
      }
    });
    if (beyond) second.slice(1).forEach(q => c.shape('circle', {cx: q.x, cy: q.y, r: 4, fill: 'none', stroke: ink}));
    staticFrame.forEach(p => c.counter(p, '', {'data-base': ''}));
    if (!fill && !beyond) source.slice(2).forEach(p => c.counter(p, 'c', {'data-stays-out': ''}));
    if (dragging >= 0) allowed(dragging).forEach(j => outline(spot(dragging, j), target === j ? {fill: soft, 'stroke-width': 3} : {}));
    function drawPiece(i, q, held) {
      const {id, mark} = pieces[i];
      const markedB = !fill && !beyond;
      const node = c.piece(id,q.x,q.y,() => {
        c.counter(pos(0,0), markedB ? '' : mark, {'data-counter': id});
        if (markedB) {
          c.label(5,5,'b');
          c.line(-11,5,-4,-5,{'stroke-width':2});
          if (i === 1) c.line(-11,-5,-4,5,{'stroke-width':2});
        }
      });
      node.firstElementChild.setAttribute('stroke',held ? accent : ink);
    }
    pieces.forEach((_, i) => { if (i !== dragging) drawPiece(i, spot(i, where[i]), false); });
    if (dragging >= 0) drawPiece(dragging, c.bounded(p), true);
    if (fill) c.label(160, 349, 'A small ring is a vacant space.');
  }
  function render() {
    draw();
    c.available(where.some(Boolean));
    handles.forEach((handle, i) => {
      const p = spot(i, where[i]);
      // Make room for both b grips even at doubled text size on a narrow reader.
      const offset = !fill && !beyond ? (i ? 10 : -10) : 0;
      c.area(handle, pos(p.x + offset, p.y), 50, 48, allowed(i).length > 0);
    });
    const n = where.filter(place => place === 1).length;
    if (fill) {
      c.limit(forward,n === 10); c.limit(back,n === 0);
      forward.textContent = n < 7 ? `Move ${pieces[n].id} into the frame` : n < 10 ? 'Fill the next space from reserve' : 'Frame is full';
      back.textContent = n > 0 ? `Return ${n > 7 ? 'the last reserve counter' : pieces[n-1].id}` : 'Return the last counter';
      const moved = pieces.slice(0, Math.min(7, n)).map(({mark}) => mark).join(', ');
      c.read(`${n} in the frame; ${10 - n} vacant.${n ? ` Letters inside: ${moved}.` : ''}${n > 7 ? ` Reserve counters inside: ${n - 7}.` : ''} ${n < 7 ? `Next: ${pieces[n].id}.` : n < 10 ? 'All seven letters are in; fill the open spaces from the reserve.' : 'Two rows of five are full.'}`,
        n >= 7 ? `7 + ${n - 7} = ${n} inside; ${n} + ${10 - n} = 10 spaces` : `${n} filled + ${10 - n} vacant = 10 spaces`);
    } else if (beyond) {
      destinations.forEach((b,j) => c.limit(b,!allowed(0).includes(j)));
      destinations[0].textContent = where[0] === 2 ? 'Bring the extra back to the tray' : 'Put extra beside the frames';
      c.read(`First frame: ten ones. The extra is ${['beside the frames', 'in the first cell of the second frame', 'off the tray'][where[0]]}. ${n ? 'Nine open spaces in the second frame are not extras.' : ''}`.trim(),
        where[0] === 2 ? '10 + 0 = 10 on the tray' : '10 + 1 = 11 on the tray');
    } else {
      marked.forEach((b,i) => { b.textContent = where[i] ? `Return ${pieces[i].id} beside the frame` : `Fill with ${pieces[i].id}`; });
      const moved = pieces.filter((_, i) => where[i] === 1).map(({id}) => id);
      c.read(`${8 + n} inside and ${6 - n} beside the frame. ${n ? `${moved.join(' and ')} ${n === 1 ? 'is' : 'are'} now inside.` : 'Both marked b counters are beside it.'} The same fourteen stay on the mat.`,
        n === 2 ? '8 + (2 + 4) = 10 + 4 = 14' : `${8 + n} + ${6 - n} = 14`);
    }
  }
  const land = (i, j) => { where[i] = j; c.animate(render); c.say(); };
  const move = (i, j) => {
    if (pieces[i] && allowed(i).includes(j)) land(i, j);
    else c.say('No move in that direction from here.');
  };
  const destination = j => beyond ? ['beside the frames', 'in the first cell of the second frame', 'off the tray'][j] : j ? 'in its open cell' : 'back on its outline';
  pieces.forEach(({id}, i) => c.drag(handles[i], () => spot(i, where[i]),
    p => allowed(i).find(j => near(p, spot(i, j), 25, 24)),
    (p, j) => { draw(i, p, j); return j != null ? `Release ${id} ${destination(j)}.` : `Move ${id} toward a dashed landing spot.`; },
    j => land(i, j), draw, `Drag ${id} to its open spot.`));
  let forward, back, destinations, marked;
  if (fill) {
    forward = c.control('forward', '', () => move(where.lastIndexOf(1) + 1, 1));
    back = c.control('back', '', () => move(where.lastIndexOf(1), 0));
  } else if (beyond) {
    destinations = [c.control('beside', '', () => move(0, 0)),
      c.control('second-frame', 'Put extra in second frame', () => move(0, 1)),
      c.control('off-tray', 'Take extra off the tray', () => move(0, 2))];
  } else marked = pieces.map((_, i) => c.control('move-counter', '', () => move(i, 1 - where[i])));
  const init = () => { where = pieces.map(() => 0); render(); };
  init();
  return c.reset(init);
}

function rack(ui, parts) {
  alternateSubview(parts.scene, 'ten-frame-placement-empty-spaces');
  const c = board(ui, parts, 'rack', 194);
  const handle = c.hit('top beads');
  let split = 0;
  function draw(shown = split) {
    c.draw();
    c.label(160, 21, shown === 7 ? 'Seven: five plain and two striped' : 'Show seven on the top rod');
    [58, 149].forEach((y, row) => {
      c.line(20, y, 300, y, {'stroke-width': 3});
      c.line(20, y - 15, 20, y + 15);
      c.line(300, y - 15, 300, y + 15);
      sequence(10, i => {
        const x = (!row && i < shown ? 31 : 118) + 19 * i;
        c.piece(`bead-${row}-${i}`,x,y,() => {
          c.shape('ellipse', {cx:0,cy:0,rx:8.5,ry:15,fill:soft,stroke:ink,'data-bead':`${row}-${i}`});
          if (i >= 5) {
            c.line(-4,8,4,-8,{'stroke-width':2});
            c.line(-3,12,6,-6);
          }
        });
      });
    });
    c.label(160, 101, `${shown} left · ${10 - shown} waiting`);
    c.label(160, 183, 'Bottom rod stays parked');
  }
  function render() {
    draw();
    c.limit(left,split === 10); c.limit(right,split === 0);
    c.available(split !== 0);
    c.read(`Top rod: ${Math.min(5, split)} plain and ${Math.max(0, split - 5)} striped at the left, ${10 - split} waiting. Bottom rod: ten parked at the right.`,
      split === 7 ? '5 + 2 = 7 at the left; 7 + 3 = 10 on the top rod' : `${split} + ${10 - split} = 10 on the top rod`);
  }
  function set(next) { if (next !== split) { split = next; c.animate(render); c.say(); } }
  c.area(handle, pos(160, 58), 280, 52);
  c.drag(handle, () => pos(160, 58), (_, raw, start) => {
    if (Math.abs(raw.y - 58) > 27) return null;
    const distance = start.start.x - raw.x;
    // Snap to a prefix, spreading the remaining steps over the available sweep.
    const space = distance > 0 ? start.start.x - 20 : 300 - start.start.x;
    const travel = Math.min(1, Math.abs(distance) / Math.max(1, space));
    return distance > 0 ? split + Math.round(travel * (10 - split)) : split - Math.round(travel * split);
  }, (_, to) => {
    draw(to ?? split);
    return to == null ? 'Stay on the top rod.' : `Release with ${to} beads at the left.`;
  }, set, draw, 'Slide along the top rod.');
  const left = c.control('left', 'Slide one more bead left', () => set(split + 1));
  const right = c.control('right', 'Slide one bead back right', () => set(split - 1));
  render();
  return c.reset(() => { split = 0; render(); });
}

const pairs = [ [[8, 6], [16, -2]], [[13, -8], [2, 4]], [[0, 7], [10, -3]] ];
const expression = ([a, b]) => a ? `${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : `${b}`;

function compare(ui, parts) {
  const c = board(ui, parts, 'equation-bars', 346);
  const zero = 27, unit = 16, at = n => zero + n * unit;
  const sides = ['Left', 'Right'];
  let selected = 0, swapped = false, done = [false, false];
  const pair = () => swapped ? [...pairs[selected]].reverse() : pairs[selected];
  const row = i => 44 + i * 155;
  const dock = i => pos(157, row(i) + 76);
  const onBar = (i, a, b) => pos(at(a + b / 2), row(i) + 13);
  const home = (i, a, b) => (b < 0) === done[i] ? dock(i) : onBar(i, a, b);
  const handles = sides.map(side => c.hit(`${side} term`));
  function draw(dragging = -1, ghost, target) {
    c.draw();
    const complete = done.every(Boolean), values = pair().map(([a, b]) => a + b);
    c.line(zero, 38, zero, row(1) + 27, dashed);
    if (complete) for (const value of new Set(values)) {
      c.line(at(value), row(0) + 26, at(value), row(1), {stroke: accent, ...dashed});
    }
    pair().forEach(([a, b], i) => {
      const y = row(i), n = Math.abs(b), p = dock(i), q = onBar(i, a, b);
      c.label(160, y - 19, `${sides[i]} expression: ${expression([a, b])}`);
      c.line(zero, y + 26, at(16), y + 26);
      c.label(zero - 10, y + 20, '0', 14);
      const base = a + Math.min(b, 0);
      if (base) c.strip(zero, y, base, unit, 26, {'data-base': sides[i]});
      c.box(q.x - n * unit / 2, y, n * unit, 26, {fill: 'none', ...dashed});
      c.box(p.x - n * unit / 2, p.y - 13, n * unit, 26, {fill: 'none', ...dashed});
      const piece = i === dragging ? c.bounded(ghost, n * unit / 2 + 2, 14) : home(i, a, b);
      const strip = c.piece(`${selected}-term-${swapped ? 1-i : i}`,piece.x,piece.y,() =>
        c.strip(-n*unit/2,-13,n,unit,26,{},true));
      strip.firstElementChild.setAttribute('data-term',sides[i]);
      strip.firstElementChild.setAttribute('stroke',target != null && dragging === i ? accent : ink);
      c.label(160, p.y - 24, b < 0 ? done[i] ? 'Removed from the bar' : 'Lift strip to here' : done[i] ? 'Joined to the bar' : 'Place strip on the bar', 14);
      c.label(160, p.y + 29, done[i] ? `Value: ${values[i]}` : 'Not yet evaluated', 14);
    });
    if (complete) {
      const low = Math.min(...values), high = Math.max(...values);
      if (low !== high) c.bracket(at(low), at(high), 301, {'stroke-width': 2, 'data-mismatch': ''});
      c.label(160, 327, low === high ? 'The two ends match.' : 'The ends differ by one unit.');
    }
  }
  const cases = c.choices('Which proposed equation will you test?');
  const choices = pairs.map((row, i) => c.control('equation-case', row.map(expression).join(' = '), () => select(i), cases));
  const terms = sides.map((side, i) => c.control('term', side, () => change(i)));
  const swap = c.control('swap', 'Swap completed expressions', () => {
    swapped = !swapped;
    c.animate(render); c.say();
  });
  function render() {
    draw();
    choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === selected)));
    c.limit(swap,!done.every(Boolean));
    c.available(selected !== 0 || swapped || done.some(Boolean));
    const values = pair().map(([a, b], i) => {
      c.area(handles[i], home(i, a, b), Math.max(48, Math.abs(b) * unit), 47);
      terms[i].textContent = `${sides[i]}: ${b < 0 ? done[i] ? 'put back' : 'lift off' : done[i] ? 'detach' : 'place'} the ${Math.abs(b)}-unit strip`;
      return a + b;
    });
    const [l, r] = values;
    c.read(`Proposed: ${pair().map(expression).join(' = ')}. ${sides.map((side, i) => `${side}: ${done[i] ? values[i] : 'not yet evaluated'}.`).join(' ')}${done.every(Boolean) ? l === r ? ' True: the same length.' : ` False: the ${l > r ? 'left' : 'right'} side is one unit longer.` : ''}`,
      done.every(Boolean) ? `Values: ${l} ${l === r ? '=' : l < r ? '<' : '>'} ${r}` : 'Build both sides on the same unit scale before swapping.');
  }
  function change(i) { done[i] = !done[i]; c.animate(render); c.say(); }
  function prepare(i) { selected = i; swapped = false; done = [false, false]; render(); }
  function select(i) { if (i !== selected) { c.settle(); prepare(i); c.say(); } }
  sides.forEach((_, i) => c.drag(handles[i], () => home(i, ...pair()[i]), p => {
    const [a, b] = pair()[i];
    return near(p, (b < 0) === done[i] ? onBar(i, a, b) : dock(i), Math.max(18, Math.abs(b) * unit / 2), 24) ? i : null;
  }, (p, to) => {
    draw(i, p, to);
    return to == null ? 'Aim for the other dashed spot on this expression.' : 'Release to snap the strip into place.';
  }, change, draw, 'Drag the strip on its own expression.'));
  prepare(0);
  return c.reset(() => prepare(0));
}

const roles = ['Start', 'Change', 'Result'];
const tinStories = [
  'Six were in the tin. Jo added three. How many are inside now?',
  'Six were in the tin. Jo added some. Now there are nine. How many went in?',
  'Jo added three and found nine in the tin. How many were there at first?',
  'Nine were in the tin. Jo took out three. How many stayed?',
  'Nine were in the tin. Jo took some out, leaving six. How many came out?',
  'Jo took three out and six stayed. How many were in the tin at first?',
];
const missingRole = [2, 1, 0];

function tin(ui, parts) {
  const story = ui.element(parts.scene, 'p', '', tinStories[0]);
  const c = board(ui, parts, 'tin', 344);
  const letters = 'ABC';
  const original = sequence(6, i => pos(45 + 50 * (i % 3), 73 + 50 * Math.floor(i / 3)));
  const inside = sequence(3, i => pos(45 + 50 * i, 173));
  const outside = sequence(3, i => pos(253, 73 + 50 * i));
  const tabs = inside.map((_, i) => c.hit(letters[i]));
  let choice = 0, step = 0, revealed = false;
  const add = () => choice < 3;
  const hidden = () => missingRole[choice % 3];
  const counts = () => add() ? [6, 3, 9] : [9, 3, 6];
  const spot = i => ((i < step) === add() ? inside : outside)[i];
  const nextSpot = i => (spot(i) === inside[i] ? outside : inside)[i];
  const permitted = i => i === step || i === step - 1;
  const canReveal = () => hidden() === 0 || step === 3;
  const isCovered = role => !revealed && role === hidden();
  const captionSpot = role => pos(55 + role * 105, 317);
  function draw(moving = -1, p, target) {
    c.draw();
    c.box(16, 47, 164, 156, {rx: 16, fill: 'none', 'stroke-width': 2});
    c.box(226, 47, 54, 156, {rx: 9, fill: 'none', ...dashed});
    c.label(97, 32, 'In the tin');
    c.label(253, 32, add() ? 'Waiting' : 'Out of tin');
    original.forEach(q => c.counter(q, '', {'data-original': ''}));
    for (const i of [0, 1, 2]) {
      const to = nextSpot(i), q = spot(i);
      c.shape('circle', {cx: to.x, cy: to.y, r: 19, fill: moving === i && target != null ? soft : 'none', stroke: ink, ...dashed});
      if (moving !== i) drawButton(q,i);
      if (add() && i < step && !(i === 2 && isCovered(2))) c.label(q.x, 199, String(7 + i), 13);
    }
    if (moving >= 0 && moving < 3) drawButton(c.bounded(p),moving);
    c.line(12, 220, 308, 220);
    c.label(160, 239, 'Story snapshots');
    counts().forEach((count, role) => {
      const q = captionSpot(role);
      c.label(q.x, 260, roles[role]);
      const pictured = role === 0 ? count : role === 1 ? step : step === 3 ? count : 0;
      if (!pictured) c.label(q.x, 290, 'Not yet', 14);
      sequence(pictured, i => {
        const x = q.x + 17 * ((i % (role === 1 ? 3 : 5)) - (role === 1 ? 1 : 2));
        const y = 276 + 18 * Math.floor(i / 5);
        if (role === 1 || i >= 6) c.label(x, y + 5, letters[role === 1 ? i : i - 6], 13);
        else c.shape('circle', {cx: x, cy: y, r: 5, fill: soft, stroke: ink});
      });
      if (role === hidden()) c.box(q.x - 26, q.y - 12, 52, 24, {fill: 'none', ...dashed});
      if (!isCovered(role)) c.label(q.x, q.y + 5, String(count));
      else {
        c.box(q.x-26,q.y-12,52,24,{fill:ink,rx:4,'data-shutter':''});
        c.label(q.x,q.y+5,'?').style.fill = paper;
      }
    });
  }
  function drawButton(q,i) {
    c.piece(`button-${letters[i]}`,q.x,q.y,() => c.counter(pos(0,0),letters[i],{'data-button':letters[i]}));
  }
  function render() {
    draw();
    tabs.forEach((tab, i) => c.area(tab, spot(i), 48, 48, permitted(i)));
    choices.forEach((node, i) => node.setAttribute('aria-pressed', String(choice === i)));
    c.available(choice !== 0 || step > 0 || revealed);
    c.limit(forward,step === 3); c.limit(back,step === 0); c.limit(check,!canReveal());
    forward.textContent = step < 3 ? `${add() ? 'Add' : 'Take out'} button ${letters[step]}` : 'All three buttons moved';
    back.textContent = step > 0 ? `Put button ${letters[step-1]} back` : 'Undo the last button move';
    check.textContent = `${revealed ? 'Cover' : 'Check'} ${roles[hidden()].toLowerCase()} amount`;
    const present = add() ? 6 + step : 9 - step;
    const countsHere = (step === 0 && isCovered(0)) || (step === 3 && isCovered(2)) ? 'Count the buttons to check how many are in the tin.' : `${present} buttons in the tin.`;
    const progress = step === 0 ? 'At the start.' : step === 3 ? 'Story complete.' : 'The story is still in progress.';
    const named = isCovered(hidden()) ? `${roles[hidden()]} is hidden.${canReveal() ? ' Count to find it, then check.' : ' Move all three buttons before checking.'}` : `${roles[hidden()]} is ${counts()[hidden()]} buttons.`;
    const [a, b, r] = counts().map((n, i) => isCovered(i) ? '□' : n);
    c.read(`${progress} ${step ? `${[...letters.slice(0, step)].join(', ')} ${add() ? 'moved in' : 'moved out'}. ` : ''}${countsHere} ${named}`,
      `Story equation: ${a} ${add() ? '+' : '−'} ${b} = ${r}`);
  }
  function setStep(next) {
    step = next;
    if (!canReveal()) revealed = false;
    c.animate(render); c.say();
  }
  function move(i) { setStep(i === step ? step + 1 : step - 1); }
  const storyCases = c.choices('Choose a story and its unknown');
  const choices = tinStories.map((_, i) => c.control('story', `${i < 3 ? 'Add to' : 'Take from'} · hide ${roles[missingRole[i % 3]].toLowerCase()}`, () => {
    if (choice !== i) { c.settle(); prepare(i); c.say(); }
  },storyCases));
  const forward = c.control('forward', '', () => move(step));
  const back = c.control('back', '', () => move(step-1));
  function toggle() {
    if (!canReveal()) { c.say('Finish moving A, B and C to check this amount.'); return; }
    revealed = !revealed; render(); c.say();
  }
  const check = c.control('check', 'Check result amount', toggle);
  tabs.forEach((tab, i) => c.drag(tab, () => spot(i), p => permitted(i) && near(p, nextSpot(i), 24, 24) ? i : null,
    (p, to) => { draw(i, p, to); return to != null ? `Release ${letters[i]} on the marked spot.` : `Drag ${letters[i]} to its open spot across from it.`; },
    move, draw, `Move ${letters[i]} between its spots.`));
  function prepare(i) { choice = i; step = 0; revealed = false; story.textContent = tinStories[i]; render(); }
  prepare(0);
  return c.reset(() => prepare(0));
}

function partWhole(ui, parts, tickets) {
  const c = board(ui, parts, 'part-whole', 226);
  const values = tickets ? [24, 9, 33] : [4, 3, 7];
  const names = tickets ? ['Adult', 'Child', 'Whole tray'] : ['Round', 'Square', 'Whole tray'];
  const unit = tickets ? 8.4 : 40;
  const left = 20, seam = left + values[0] * unit, end = left + values[2] * unit;
  const spans = [[left, seam], [seam, end], [left, end]];
  const captions = spans.map(([a, b], i) => pos((a + b) / 2, i === 2 ? 51 : 197));
  const initialMask = tickets ? 0 : 2;
  let masked, lifted;
  function draw() {
    c.draw();
    c.label(160, 19, names[2]);
    c.label(160, 146, tickets ? 'One interval is one ticket.' : 'One shape is one button.', 14);
    c.line(seam, 70, seam, 130, {stroke: accent, ...dashed});
    c.line(seam, 151, seam, 159, {stroke: accent, ...dashed});
    if (tickets) {
      c.strip(left, 91, values[0], unit, 34, {'data-part': 'adult'});
      c.strip(seam, 91, values[1], unit, 34, {'data-part': 'child'}, true);
    } else {
      c.box(left, 91, end - left, 34, {rx: 10, fill: 'none', stroke: accent});
      sequence(4, i => c.counter(pos(left + (i + .5) * unit, 108), '', {'data-part': 'round'}));
      sequence(3, i => c.box(seam + (i + .5) * unit - 13, 95, 26, 26, {fill: soft, 'stroke-width': 2, 'data-part': 'square'}));
    }
    captions.forEach((q, i) => {
      c.bracket(...spans[i], i === 2 ? 71 : 157, {'stroke-width': i === masked && !lifted ? 1.5 : 3, 'data-bracket': names[i]});
      if (i < 2) c.label(q.x, q.y - 20, names[i]);
      const covered = i === masked && !lifted;
      c.box(q.x-29,q.y-13,58,26,{fill:covered ? ink : i === masked ? soft : paper,rx:4,
        ...(covered ? {'data-cover':''} : dashed)});
      const caption = c.label(q.x,q.y+5,covered ? '?' : String(values[i]));
      if (covered) caption.style.fill = paper;
    });
  }
  function render() {
    draw();
    options.forEach((b,i) => b.setAttribute('aria-pressed',String(i === masked)));
    checkButton.textContent = lifted ? `Hide ${names[masked].toLowerCase()} count again` : `Check ${names[masked].toLowerCase()} count`;
    c.available(masked !== initialMask || lifted);
    const equation = values.map((value, i) => i === masked && !lifted ? '□' : value);
    const what = !lifted ? `${names[masked]} count is covered.` : `${names[masked]} count is ${values[masked]}.`;
    const check = lifted && masked < 2 ? `; ${values[2]} − ${values[1 - masked]} = ${values[masked]}` : '';
    c.read(`${what} ${masked === 2 ? 'Add the two counts to find the whole.' : 'Subtract the known part from the whole.'} The objects stay put.`, `${equation[0]} + ${equation[1]} = ${equation[2]}${check}`);
  }
  const cases = c.choices('Choose the missing count');
  const options = names.map((name,i) => c.control('cover',name,() => {
    if (masked !== i) { masked = i; lifted = false; render(); c.say(); }
  },cases));
  const checkButton = c.control('lift','',() => { lifted = !lifted; render(); c.say(); });
  function init() { masked = initialMask; lifted = false; render(); }
  init();
  return c.reset(init);
}

function subtotal(ui, parts) {
  const c = board(ui, parts, 'subtotal', 251);
  const zero = 24, looseZero = 60, unit = 6.5, at = n => zero + n * unit;
  const y = 127, dock = pos(160, 209), gapY = 79;
  const afternoon = c.hit('afternoon strip'), joined = c.hit('joined subtotal'), gap = c.hit('gap endpoint');
  let stage = 0;
  const base = () => stage >= 2 ? zero : looseZero;
  const joinedOrigin = () => pos(base() + 12 * unit, y);
  const joint = () => pos(base() + 28.5 * unit, y);
  const end = () => pos(at(stage === 3 ? 40 : 33), gapY);
  function draw(moving, p, target) {
    c.draw();
    const shift = moving === 'joined' ? ui.clamp(p.x - 12 * unit, 12, 308 - 33 * unit) : base();
    c.label(160, 19, 'Other window: 40 tickets');
    c.strip(zero, 30, 40, unit, 25, {'data-window': 'other'});
    c.label(zero, 72, '0', 14);
    c.line(zero, 55, zero, y + 19, dashed);
    c.box(looseZero, y - 18, 33 * unit, 36, {fill: 'none', ...dashed});
    if (stage > 0) c.box(zero, y - 18, 33 * unit, 36, {fill: 'none', ...dashed, stroke: accent});
    c.piece('before',shift,y,() => c.strip(0,-13,24,unit,26,{'data-window':'before'}));
    c.label(shift, y + 35, '0', 14);
    c.label(shift + 12 * unit, y + 35, 'Before lunch: 24', 14);
    const a = moving === 'afternoon' ? c.bounded(p, 32, 16) : stage === 0 ? dock : pos(shift + 28.5 * unit, y);
    c.box(dock.x - 29.25, dock.y - 13, 58.5, 26, {fill: target === 0 && moving === 'afternoon' ? soft : 'none', ...dashed});
    c.piece('after',a.x,a.y,() => c.strip(-29.25,-13,9,unit,26,{'data-window':'after'},true));
    if (stage > 0 && moving !== 'afternoon') {
      c.label(shift + 28.5 * unit, y + 35, 'After: 9', 14);
      c.label(shift + 16.5 * unit, 184, 'First window subtotal: 33');
    } else c.label(160, 239, 'After lunch: 9 tickets', 14);
    if (stage >= 2) {
      c.line(at(33), 55, at(33), y - 14, {stroke: accent, ...dashed});
      c.line(at(40), 55, at(40), 98, {stroke: accent, ...dashed});
      c.label(at(33), 105, '33', 14);
      c.label(at(40), 105, '40', 14);
      const edge = moving === 'gap' ? ui.clamp(p.x, at(33), at(40)) : end().x;
      c.bracket(at(33), edge, gapY, {'stroke-width': 2.5, 'data-gap': ''});
      if (edge > at(33)) c.box(at(33),30,edge-at(33),25,{fill:'none',stroke:accent,'stroke-width':2,'data-difference':''});
      [at(33), at(40)].forEach(x => c.shape('circle', {cx: x, cy: gapY, r: 10, fill: 'none', stroke: accent, ...dashed}));
      c.shape('circle',{cx:edge,cy:gapY,r:6,fill:ink,'data-gap-tip':''});
      c.label(126, gapY + 5, stage === 3 && moving !== 'gap' ? '7 more tickets' : 'Gap starts at 33', 14);
    }
  }
  function render() {
    draw();
    c.available(stage > 0);
    c.limit(forward,stage === 3); c.limit(back,stage === 0);
    forward.textContent = ['Join 9 after 24','Align both zeros','Measure from 33 to 40','Difference found'][stage];
    back.textContent = ['Undo the last step','Detach the 9 tickets','Slide the subtotal back','Retract the bracket'][stage];
    c.area(afternoon, stage === 0 ? dock : joint(), 58.5, 48, stage < 2);
    c.area(joined, joinedOrigin(), 136, 48, stage === 1 || stage === 2);
    c.area(gap, end(), 44, 44, stage >= 2);
    const state = [
      'First window: 24 before lunch. Join the separate 9 sold after lunch. Other window: 40 tickets.',
      'First window: subtotal of 33. Slide the joined pieces left so the two zeros match.',
      'Both totals start at zero. Stretch the bracket from the subtotal end at 33 to 40.',
      'The aligned bars show 7 more tickets at the other window. Only the interval from 33 to 40 is the difference.',
    ];
    c.read(state[stage], ['24 and 9 are separate.', '24 + 9 = 33', '24 + 9 = 33; 33 + □ = 40', '24 + 9 = 33; 33 + 7 = 40'][stage]);
  }
  function set(next) { stage = next; c.animate(render); c.say(); }
  const forward = c.control('ticket-step','',() => set(stage+1));
  const back = c.control('ticket-undo','',() => set(stage-1));
  function drag(handle, name, from, dest, next, hint) {
    c.drag(handle, from, p => near(p, dest(), name === 'gap' ? 19 : 24, name === 'gap' ? 19 : 25) ? next() : null,
      (p, to) => { draw(name, p, to); return to == null ? hint : 'Release to snap to the marked spot.'; }, set, draw, hint);
  }
  drag(afternoon, 'afternoon', () => stage === 0 ? dock : joint(), () => stage === 0 ? joint() : dock,
    () => stage === 0 ? 1 : 0, 'Slide the nine between its dock and the space after 24.');
  drag(joined, 'joined', joinedOrigin, () => pos((stage === 1 ? zero : looseZero) + 12 * unit, y),
    () => stage === 1 ? 2 : 1, 'Slide the joined bar between the two outlines.');
  drag(gap, 'gap', end, () => pos(at(stage === 2 ? 40 : 33), gapY),
    () => stage === 2 ? 3 : 2, 'Move the bracket tip between 33 and 40.');
  render();
  return c.reset(() => { stage = 0; render(); });
}

export function specifications(ui) {
  const spec = (title, instruction, setup, ...args) => ({title, instruction, setup: parts => setup(ui, parts, ...args)});
  return {
    'ten-frame-placement-empty-spaces': spec('Fill the ten-frame', 'How many spaces will be empty after A–G move? Move each letter in order, then fill what is left from the reserve.', tenFrame, 'fill'),
    'number-rack-prefix': spec('Slide the beads on a rack', 'How can you show seven as five and two? Slide the top beads on their rod, or use the buttons. The bottom rod stays parked.', rack),
    'ten-frame-placement-beyond-ten': spec('Move the one beyond ten', 'When are there eleven on the tray? Move just the extra. Is the total the same if it sits beside the frames or inside the second one?', tenFrame, 'beyond'),
    'ten-frame-placement-trace-the-two': spec('Follow the two marked counters', 'Which two from six will make ten? Move each marked counter to its matching cell. Do any counters leave the mat?', tenFrame, 'regroup'),
    'compare-equation-values': spec('Build and compare both sides', 'Do both sides have the same value? Test a proposed equation by joining or lifting a strip on each row, then compare the ends.', compare),
    'start-change-result': spec('Move buttons through a tin story', 'Which amount is missing? Pick a story and move the lettered buttons as it happens. Check the missing label when you can work it out.', tin),
    'mask-part-whole-tray-parts': spec('Cover a button count', 'Can the other two counts tell you the hidden count? Choose a label to hide. The shapes stay in their parts of the tray.', partWhole, false),
    'subtotal-to-gap': spec('Build a subtotal, then measure the gap', 'How many more tickets did the other window sell? Join the morning and afternoon strips, line up the zeros, then measure only the gap between the ends.', subtotal),
    'mask-part-whole-adult-and-child-tickets': spec('Cover a ticket count', 'Can you find a missing ticket count? Choose a label to hide and use the brackets to see how adult and child tickets make the whole.', partWhole, true),
  };
}
