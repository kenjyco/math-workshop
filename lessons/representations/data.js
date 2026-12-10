const birds = ['Robin', 'Wren', 'Finch'];
const materials = ['Paper', 'Felt', 'Foil', 'Cork'];
const visits = [0, 1, 2, 0, 2, 0, 1, 2, 0, 2].map((category, i) => ({id: String(i + 1), category}));
const strips = [42, 58, 61, 32, 71, 68, 79].map((end, i) => ({
  id: 'ABCDEFG'[i], end, category: [0, 1, 0, 2, 1, 0, 3][i], value: Math.round(end / 10),
}));
const inchStrips = [4, 6, 8, 5, 6, 5, 8].map((value, i) => ({id: 'ABCDEFG'[i], value}));
const ribbons = [{id: 'C', value: 3}, {id: 'A', value: 4}, {id: 'B', value: 4}, {id: 'D', value: 6}];
const steps = (count, fn) => Array.from({length: count}, (_, i) => fn(i));
const without = (list, item) => list.filter(other => other !== item);
const inside = ({x, y}, left, top, width, height) => x >= left && x <= left + width && y >= top && y <= top + height;
const ink = 'var(--ink)';
const rule = 'var(--rule)';
const surface = 'var(--surface)';
const soft = 'var(--soft)';
const accent = 'var(--action-ink)';

export function specifications(ui) {
  function line(g, x1, y1, x2, y2, attr) {
    return ui.svg(g, 'line', {x1, y1, x2, y2, stroke: ink, 'stroke-width': 1.5, ...attr});
  }
  function box(g, x, y, width, height, attr) {
    return ui.svg(g, 'rect', {x, y, width, height, fill: surface, stroke: ink, ...attr});
  }
  function path(g, d, attr) {
    return ui.svg(g, 'path', {d, fill: 'none', stroke: ink, 'stroke-width': 2, ...attr});
  }
  function label(g, x, y, text, attr) {
    const node = ui.svgLabel(g, x, y, text);
    if (attr) ui.setAttributes(node, attr);
    return node;
  }
  const left = {'text-anchor': 'start', style: 'text-anchor:start'};
  const dashed = {'stroke-dasharray': '4 3'};
  const highlight = {stroke: accent, 'stroke-width': 3};
  // At 320px and 200% root text the data panel leaves 238px for the board.
  // A 60-unit hit cell then measures 44.625px in either direction.
  const hitSize = 60;
  const pitch = 62;
  function chip(g, x, y, id, note, selected) {
    box(g, x - 28, y - 18, 56, 36, {rx: 4, ...(selected ? {fill: soft, ...highlight} : {})});
    label(g, x, y + (note ? -2 : 5), id);
    if (note) label(g, x, y + 13, note, {style: 'font-size:13px'});
  }
  function cross(g, x, y, id, selected, labelLeft = x > 285) {
    if (selected) box(g, x - 11, y - 11, 22, 22, {rx: 3, fill: soft, ...highlight});
    path(g, `M${x - 6} ${y - 6}l12 12m-12 0l12 -12`);
    if (id) label(g, x + (labelLeft ? -11 : 11), y + 5, id,
      {style: `text-anchor:${labelLeft ? 'end' : 'start'};font-size:14px`});
  }

  // The same gesture rules drive the large tab and the pictured objects. Preview
  // draws a proposed state on a separate layer; hit targets survive until release.
  function board(parts, height) {
    const {scene, current, equation, actions, status, describePreview} = parts;
    const diagram = ui.diagram(scene, 'data-diagram', height);
    const {frame, art, place, point} = diagram;
    // Keep horizontal padding from growing into the touch targets when the
    // reader enlarges text. Cap the board width to limit vertical drag spans.
    frame.closest?.('.representation-panel')?.style.setProperty('padding-inline', '8px');
    frame.style.maxWidth = '360px';
    const committed = ui.svg(art, 'g', {'data-layer': 'committed'});
    const preview = ui.svg(art, 'g', {'data-layer': 'preview', 'pointer-events': 'none'});
    const hits = ui.svg(art, 'g', {'data-layer': 'targets'});
    let dirty = false, feedback = '';
    const syncReset = () => parts.setResetAvailable(dirty || Boolean(feedback) || Boolean(committed.getAnimations?.({subtree:true}).length));
    const track = animation => { animation.onfinish = syncReset; syncReset(); };
    function report(text, math, announce, changed) {
      dirty = changed;
      current.textContent = text;
      equation.textContent = math;
      syncReset();
      if (announce) status.textContent = `${text} ${math}`;
    }
    function control(text, action, pressed, parent = actions) {
      const node = ui.button(parent, 'data-action', text);
      node.addEventListener('click', () => {
        if (node.getAttribute('aria-disabled') === 'true') return;
        ui.interrupt(frame);
        action();
      });
      if (pressed !== undefined) select(node, pressed);
      return node;
    }
    const select = (node, chosen) => node.setAttribute('aria-pressed', String(chosen));
    const response = ui.element(current.parentNode, 'p', 'representation-data-feedback');
    // The host renders the committed reading and equation separately from a conjecture.
    current.after(response);
    response.hidden = true;
    function limit(message) {
      feedback = message;
      response.hidden = false;
      response.textContent = status.textContent = message;
      syncReset();
    }
    function animateMark(node, dx, dy) {
      if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (dx || dy) track(node.animate([{transform: `translate(${dx}px, ${dy}px)`, opacity: .5}, {transform: 'none', opacity: 1}],
        {duration: 300, easing: 'ease-out'}));
    }
    function strokeIn(node) {
      if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const length = node.getTotalLength();
      track(node.animate([{strokeDasharray: `${length} ${length}`, strokeDashoffset: length},
        {strokeDasharray: `${length} ${length}`, strokeDashoffset: 0}], {duration: 260}));
    }
    function draw(paint, addHits) {
      committed.getAnimations?.({subtree: true}).forEach(animation => animation.cancel());
      committed.replaceChildren();
      hits.replaceChildren();
      if (feedback) { response.hidden = true; response.textContent = feedback = ''; }
      paint(committed);
      addHits?.();
    }
    function bind(node, start, resolve, commit, tap, tab = node) {
      ui.grip(node, start, [frame], {
        preview(payload, event, moved) {
          if (!moved) return;
          const proposal = resolve(payload, point(event));
          preview.replaceChildren();
          committed.setAttribute('visibility', proposal.paint ? 'hidden' : 'visible');
          proposal.paint?.(preview);
          ui.redrawTab(tab ?? node, describePreview, proposal.message);
        },
        clear() {
          preview.replaceChildren();
          committed.removeAttribute('visibility');
          ui.redrawTab(tab ?? node, describePreview, '');
        },
        finish(payload, event, moved) {
          if (!moved) return Boolean(tap);
          const proposal = resolve(payload, point(event));
          if (proposal.apply) commit(proposal.apply);
          else limit(proposal.message);
          return false;
        },
      });
      if (tap) node.addEventListener('click', () => { ui.interrupt(frame); tap(); });
    }
    function tab(title, cue, x, y, start, resolve, commit) {
      const node = ui.dragTab(frame, title, cue);
      place(node, x, y);
      bind(node, start, resolve, commit);
      return node;
    }
    function hit(x, y, w, h, tap, drag) {
      const node = ui.svg(hits, 'rect', {x, y, width: w, height: h, fill: 'transparent'});
      if (drag) {
        const [start, resolve, commit, tab] = drag;
        bind(node, start, resolve, commit, tap, tab);
      } else if (tap) {
        node.style.cursor = 'pointer';
        node.addEventListener('click', () => { ui.interrupt(frame); tap(); });
      }
    }
    function fromCard(selector, card, x, y) {
      const matrix = art.getScreenCTM();
      if (!matrix) return;
      const rect = card.getBoundingClientRect();
      const from = new DOMPoint(rect.x + rect.width / 2, rect.y + rect.height / 2).matrixTransform(matrix.inverse());
      animateMark(committed.querySelector(selector), from.x - x, from.y - y);
    }
    return {report, control, select, limit, draw, tab, hit, place, frame, fromCard, response,
      move: (selector, dx, dy) => animateMark(committed.querySelector(selector), dx, dy),
      stroke: selector => strokeIn(committed.querySelector(selector))};
  }
  const reject = message => ({message});
  const propose = (message, paint, apply) => ({message, paint, apply});
  const commit = apply => apply();
  const trayPoint = i => [36 + i % 5 * 62, 110 + pitch * Math.floor(i / 5)];
  const hitCell = (x, y) => [x - hitSize / 2, y - hitSize / 2, hitSize, hitSize];
  function drawTray(g, items, isUsed, selected, note, position = trayPoint) {
    items.forEach((item, i) => {
      const [x, y] = position(i);
      if (isUsed(item)) box(g, x - 28, y - 18, 56, 36, {rx: 4, ...dashed, stroke: rule});
      else chip(g, x, y, item.id, note(item), selected.includes(item));
    });
  }
  function drawBars(g, groups, names, max, stepValue, baseline, selected, drawMark) {
    const dx = 272 / names.length;
    const unit = hitSize;
    steps(max + 1, i => {
      const y = baseline - i * unit;
      line(g, 36, y, 310, y, {stroke: i ? rule : ink});
      label(g, 22, y + 5, String(i * stepValue));
    });
    groups.forEach((group, category) => {
      const x = 36 + dx * (category + .5);
      group.forEach((item, level) => {
        const y = baseline - (level + 1) * unit;
        box(g, x - hitSize / 2, y, hitSize, unit, selected === item ? {fill: soft, ...highlight} : {fill: rule});
        drawMark?.(g, item, x, y + unit / 2 + 5);
      });
      label(g, x, baseline + 22, names[category]);
    });
  }

  // Hit cells align with the four columns of the scaled bar graph.
  const barHit = (category, level, baseline) => hitCell(36 + 68 * (category + .5), baseline - (level + .5) * hitSize);

  function sortVisits(parts) {
    const items = visits, names = birds;
    const b = board(parts, 459);
    const top = 179, bottom = 453;
    const width = 304 / names.length;
    let placed = [], selected = items[0], tags = true;
    const groups = found => names.map((_, i) => found.filter(item => item.category === i));
    const colX = i => 8 + (i + .5) * width;
    const rowY = i => 235 + i * pitch;
    const recordPoint = i => { const [x, y] = trayPoint(i); return [x, y - 55]; };
    function paint(g, found = placed, chosen = selected) {
      label(g, 160, 17, 'Visit record · in time order');
      drawTray(g, items, item => found.includes(item), [chosen], item => names[item.category], recordPoint);
      if (tags) items.forEach((item, i) => {
        if (found.includes(item)) {
          const [x, y] = recordPoint(i);
          label(g, x, y + 5, `Slot ${item.id}`, {style: 'font-size:13px'});
        }
      });
      label(g, 160, 167, 'One dot for each visit');
      const lanes = groups(found);
      lanes.forEach((lane, i) => {
        const x = colX(i);
        box(g, x - width / 2 + 2, top, width - 4, bottom - top, {rx: 3, ...dashed});
        label(g, x, 200, names[i]);
        lane.forEach((item, n) => {
          const y = rowY(n), dot = ui.svg(g, 'g', {'data-visit': item.id});
          if (item === chosen && tags) box(dot, x - 29, y - 13, 58, 26, {rx: 4, fill: soft, ...highlight});
          ui.svg(dot, 'circle', {cx: x - 14, cy: y, r: 5, fill: ink});
          if (tags) label(dot, x + 9, y + 5, item.id);
        });
      });
    }
    function choose(item) { selected = item; render(true); }
    function move(item, destination) {
      if (!item) return reject('Show the visit numbers or choose a record card first.');
      if (placed.includes(item)) {
        if (!tags) return reject('Show the visit numbers before returning a mark to the record.');
        if (destination !== 'tray') return reject(`Return ${item.id} to its original record slot.`);
        const next = without(placed, item);
        return propose(`Return ${item.id} to its original slot.`, g => paint(g, next, item), () => {
          placed = next; choose(item);
        });
      }
      if (destination === 'tray') return reject(`Visit ${item.id} is already in the record.`);
      if (destination !== item.category) return reject(`Visit ${item.id} belongs in ${names[item.category]}.`);
      const next = [...placed, item];
      return propose(`${item.id} to ${names[item.category]}.`, g => paint(g, next, tags ? item : null), () => {
        const [x, y] = recordPoint(items.indexOf(item));
        const index = groups(placed)[item.category].length;
        placed = next; selected = tags ? item : null; render(true);
        b.move(`[data-visit="${item.id}"]`, x - colX(item.category), y - rowY(index));
      });
    }
    function drop(item, p) {
      if (item && placed.includes(item) && inside(p, 5, 25, 310, 125)) {
        const [x, y] = recordPoint(items.indexOf(item));
        if (inside(p, ...hitCell(x, y))) return move(item, 'tray');
        return reject(`Find the original slot for visit ${item.id}.`);
      }
      if (inside(p, 8, top, 304, bottom - top)) return move(item, ui.clamp(Math.floor((p.x - 8) / width), 0, names.length - 1));
      return reject(placed.includes(item) ? 'Drop back in the record tray.' : 'Drop inside a labeled picture column.');
    }
    const options = items.map(item => b.control(item.id, () => choose(item), false));
    const destinations = names.map((name, i) => b.control(`Place in ${name}`, () => run(move(selected, i))));
    const returnButton = b.control('Return to original slot', () => run(selected && placed.includes(selected) ? move(selected, 'tray') : reject(tags ? 'Select a placed mark to return it.' : 'Show visit numbers to return marks.')));
    const toggle = b.control('Show visit numbers', () => {
      tags = !tags;
      if (!tags && placed.includes(selected)) selected = items.find(item => !placed.includes(item)) ?? null;
      render(true);
    }, true);
    function run(result) { result.apply ? result.apply() : b.limit(result.message); }
    function render(announce) {
      options.forEach((node, i) => {
        const item = items[i];
        node.hidden = !tags && placed.includes(item);
        node.setAttribute('aria-label', `Select visit ${item.id}, ${names[item.category]}, ${placed.includes(item) ? 'placed' : 'in record'}`);
        b.select(node, selected === item);
      });
      b.select(toggle, tags);
      returnButton.setAttribute('aria-disabled', String(!tags || !placed.includes(selected)));
      destinations.forEach(node => node.setAttribute('aria-disabled', String(!selected || placed.includes(selected))));
      b.draw(paint, () => {
        const activeHit = (item, x, y, w, h) => b.hit(x, y, w, h, () => choose(item), [() => item, drop, commit]);
        items.forEach((item, i) => {
          if (!placed.includes(item)) {
            const [x, y] = recordPoint(i);
            activeHit(item, ...hitCell(x, y));
          }
        });
        if (tags) groups(placed).forEach((lane, i) => lane.forEach((item, n) => {
          activeHit(item, ...hitCell(colX(i), rowY(n)));
        }));
      });
      const count = groups(placed).map(lane => lane.length);
      const selection = selected ? `Visit ${selected.id} selected (${names[selected.category]}${placed.includes(selected) ? ', placed' : ', in record'}). ` : '';
      const covered = !tags ? ' Visit numbers on the dots are covered. Counts remain, but the dots cannot be put back in time order.' : '';
      const record = items.length - placed.length;
      const tie = !record ? ' Robin and Finch tie for most.' : '';
      b.report(`${selection}${record} in the record; ${names.map((name, i) => `${name}: ${count[i]}`).join(', ')}.${tie}${covered}`,
        `${count.join(' + ')} = ${placed.length} placed; ${placed.length} + ${record} = 10 visits.`, announce,
        placed.length > 0 || selected !== items[0] || !tags);
    }
    render();
    return () => { placed = []; selected = items[0]; tags = true; render(true); };
  }

  function tally(parts) {
    const b = board(parts, 219);
    let n = 0;
    const firstX = group => 26 + 152 * group;
    function paint(g, count = n) {
      if (count < 10) label(g, 160, 28, `Visit ${count + 1} is next`);
      else label(g, 160, 28, 'All ten visits are tallied');
      steps(2, group => {
        const x = firstX(group);
        box(g, x - 13, 51, 142, 143, {rx: 5, ...dashed});
        label(g, x + 58, 183, group ? 'Visits 6–10' : 'Visits 1–5');
      });
      steps(count, i => {
        const x = firstX(Math.floor(i / 5));
        const k = i % 5;
        if (k === 4) {
          line(g, x, 138, x + 115, 95, {stroke: accent, 'stroke-width': 3, 'data-stroke': i + 1});
          label(g, x + 113, 86, String(i + 1));
        } else {
          const cx = x + 13 + 26 * k;
          line(g, cx, 84, cx, 143, {'stroke-width': 3, 'data-stroke': i + 1});
          label(g, cx, 163, String(i + 1));
        }
      });
    }
    function change(next) {
      const forward = next > n;
      n = next; render(true);
      if (forward) b.stroke(`[data-stroke="${n}"]`);
    }
    const next = b.control('Tally visit 1', () => change(n + 1));
    const back = b.control('Undo last tally', () => change(n - 1));
    function render(announce) {
      next.textContent = n === 10 ? 'All visits tallied' : `Tally visit ${n + 1}`;
      back.textContent = n ? `Undo tally ${n}` : 'Undo last tally';
      next.setAttribute('aria-disabled', String(n === 10));
      back.setAttribute('aria-disabled', String(n === 0));
      b.draw(paint);
      const extra = n % 5;
      const last = !n ? '' : extra ? ` Visit ${n} is an upright stroke.` : ` Visit ${n} is the diagonal, one stroke crossing four.`;
      const count = n < 5 ? `${n} ${n === 1 ? 'visit' : 'visits'}`
        : n === 5 ? 'One group of 5 visits'
        : `5 + ${n - 5} = ${n} visits`;
      b.report(`${n} of 10 visits tallied in order.${last}`, count, announce, n !== 0);
    }
    render();
    return () => change(0);
  }

  function match(parts) {
    const b = board(parts, 430);
    const leftIds = [1, 4, 6, 9];
    let tied = false, paired = [];
    const partner = () => tied ? [3, 5, 8, 10] : [2, 7];
    const other = () => tied ? 'Finch' : 'Wren';
    const row = i => 210 + pitch * i;
    const sourcePoint = (i, side) => [67 + 63 * (i % 2) + 123 * side, 86 + pitch * Math.floor(i / 2)];
    function paint(g, done = paired) {
      label(g, 160, 24, 'Match one visit from each bird');
      const complete = done.length === partner().length;
      [leftIds, partner()].forEach((ids, side) => {
        label(g, side ? 252 : 68, 55, side ? other() : 'Robin');
        ids.forEach((id, i) => {
          if (!done.includes(i) && !(complete && !side)) {
            chip(ui.svg(g, 'g', {'data-matched-visit': id}), ...sourcePoint(i, side), String(id), '', false);
          }
        });
      });
      steps(4, i => {
        const y = row(i);
        box(g, 12, y - hitSize / 2, 286, hitSize, {...dashed, rx: 4});
        label(g, 33, y + 5, String(i + 1));
        if (done.includes(i)) {
          line(g, 96, y, 214, y, {stroke: accent, 'stroke-width': 3});
          chip(ui.svg(g, 'g', {'data-matched-visit': leftIds[i]}), 85, y, String(leftIds[i]), '', false);
          chip(ui.svg(g, 'g', {'data-matched-visit': partner()[i]}), 222, y, String(partner()[i]), '', false);
        } else if (complete) chip(ui.svg(g, 'g', {'data-matched-visit': leftIds[i]}), 85, y, String(leftIds[i]), '', false);
      });
      if (complete && !tied) path(g, `M276 ${row(2) - 17}h12V${row(3) + 17}h-12`, highlight);
    }
    function toggle(i) {
      const wasComplete = first() < 0, returning = paired.includes(i);
      paired = returning ? without(paired, i) : [...paired, i];
      render(true);
      function move(index, side, back, id) {
        const [x, y] = sourcePoint(index, side), sign = back ? -1 : 1;
        b.move(`[data-matched-visit="${id}"]`, sign * (x - (side ? 222 : 85)), sign * (y - row(index)));
      }
      move(i, 0, returning, leftIds[i]); move(i, 1, returning, partner()[i]);
      if (wasComplete !== (first() < 0) && !tied) [2, 3].forEach(index => move(index, 0, wasComplete, leftIds[index]));
    }
    const first = () => partner().findIndex((_, i) => !paired.includes(i));
    const modes = ['Wren', 'Finch'].map((name, i) => b.control(`Robin and ${name}`, () => {
      if (tied === Boolean(i)) return;
      tied = Boolean(i); paired = []; render(true);
    }, false));
    const next = b.control('Match next pair', () => toggle(first()));
    const rowButtons = steps(4, i => b.control(`Pair row ${i + 1}`, () => toggle(i)));
    function render(announce) {
      next.setAttribute('aria-disabled', String(first() < 0));
      modes.forEach((node, i) => b.select(node, tied === Boolean(i)));
      rowButtons.forEach((node, i) => {
        node.hidden = i >= partner().length;
        node.textContent = `${paired.includes(i) ? 'Undo pair' : 'Pair'} ${leftIds[i]} and ${partner()[i] ?? ''}`;
      });
      b.draw(paint);
      const matches = partner().flatMap((id, i) => paired.includes(i) ? [`row ${i + 1}: ${leftIds[i]} with ${id}`] : []).join('; ');
      const text = `${paired.length} ${paired.length === 1 ? 'pair' : 'pairs'} (${other()} matched with Robin)${matches ? ` — ${matches}` : ''}.`;
      if (first() >= 0) b.report(`${text} Not finished; more partners are available.`, 'One visit from each column makes one pair.', announce, tied || paired.length > 0);
      else b.report(`${text} ${tied ? 'Every visit has a partner.' : 'Robin visits 6 and 9 are left. Two more Robin visits, or two fewer Wren visits.'}`,
        tied ? '4 − 4 = 0 visits difference.' : '4 − 2 = 2 visits difference.', announce, true);
    }
    render();
    return () => { tied = false; paired = []; render(true); };
  }

  const cm = {items: strips, low: 3, labels: ['3', '4', '5', '6', '7', '8'], unit: 'cm', interval: '1 cm', noun: 'strip'};
  const inch = {items: inchStrips, low: 4, labels: ['1', '1¼', '1½', '1¾', '2'], unit: 'in', interval: '¼ inch', noun: 'strip'};
  const yard = {items: ribbons, low: 0, labels: ['0', '1/8', '2/8', '3/8', '4/8', '5/8', '6/8', '7/8', '1'], unit: 'yd', interval: '⅛ yard', noun: 'ribbon'};
  const tickX = (i, size) => 20 + 280 * i / (size - 1);
  const axisX = (config, value) => tickX(value - config.low, config.labels.length);
  function axis(g, config, y, titles = config.labels) {
    const x = i => tickX(i, config.labels.length);
    line(g, x(0), y, x(config.labels.length - 1), y);
    config.labels.forEach((_, i) => {
      line(g, x(i), y - 7, x(i), y + 6);
      if (titles[i]) label(g, x(i), y + 25, titles[i], {style: 'font-size:15px'});
    });
  }
  function plotMarks(g, config, placed, selected, y, identify = () => true) {
    const used = new Map();
    return placed.map(item => {
      const x = axisX(config, item.value);
      const level = used.get(item.value) ?? 0;
      const cy = y - 23 - pitch * level;
      used.set(item.value, level + 1);
      const labelLeft = x > 285 || (config === yard && item.value === 3);
      cross(ui.svg(g, 'g', {'data-observation': item.id}), x, cy, identify(item) ? item.id : null, item === selected, labelLeft);
      return {item, x, y: cy};
    });
  }
  // The record is the control. Activating a record transfers its own mark(s)
  // to the coordinate determined by the reading printed on that same record.
  function stripDisplay(parts, material) {
    const {scene, current, equation, status} = parts;
    const records = ui.element(scene, 'div', 'representation-actions representation-strip-records');
    records.setAttribute('role', 'group');
    records.setAttribute('aria-label', 'Strip records');
    Object.assign(records.style, {
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(7rem, 100%), 1fr))', maxWidth: '360px',
    });
    const {art, frame} = ui.diagram(scene, 'strip-display', material ? 410 : 194);
    frame.style.maxWidth = '360px';
    art.style.overflow = 'visible'; // A mark starts at its record immediately above the SVG.
    const marks = ui.svg(art, 'g', {});
    const flight = ui.svg(art, 'g', {'pointer-events': 'none'});
    const barBase = 380, plotBase = 140;
    const col = i => 36 + 68 * (i + .5);
    const reading = item => material ? materials[item.category] : `${item.value} cm`;
    let placed = [], focused = null, motions = [];
    const syncReset = () => parts.setResetAvailable?.(placed.length > 0 || motions.length > 0);
    const cards = strips.map(item => {
      const card = ui.button(records, 'strip-record', '');
      card.dataset.strip = item.id;
      card.style.paddingInline = '.45rem';
      card.addEventListener('click', () => transfer(item, card));
      return card;
    });

    if (material) {
      label(art, 160, 26, 'Picture graph · one symbol per strip');
      materials.forEach((name, i) => label(art, col(i), 142, name));
      line(art, 36, 124, 308, 124, {stroke: rule});
      label(art, 160, 178, 'Bar graph · one unit per strip');
      drawBars(art, materials.map(() => []), materials, 3, 1, barBase);
    } else {
      label(art, 160, 26, 'Line plot · one cross per strip');
      axis(art, cm, plotBase);
      label(art, 160, 188, 'One tick-step: 1 cm');
    }
    // Above the fixed axes and labels when a mark is moving, below the native cards.
    art.append(marks, flight);
    const key = item => material ? item.category : item.value;
    const level = (item, found) => found.slice(0, found.indexOf(item)).filter(other => key(other) === key(item)).length;
    function drawMarks(layer, item, i, selected) {
      function mark(kind, x, y, draw) {
        const g = ui.svg(layer, 'g', layer === marks ? {'data-strip-mark': item.id, 'data-mark-kind': kind} : {});
        draw(g);
        return {g, x, y};
      }
      if (!material) {
        const y = plotBase - 25 - 34 * i;
        const x = axisX(cm, item.value);
        return [mark('cross', x, y, g => cross(g, x, y, item.id, selected, item.value >= 6))];
      }
      const x = col(item.category), y = 108 - 29 * i;
      const barY = barBase - hitSize * (i + .5);
      return [
        mark('picture', x, y, g => {
          box(g, x - 20, y - 10, 40, 20, {rx: 3, fill: soft, ...(selected ? highlight : {})});
          label(g, x, y + 5, item.id);
        }),
        mark('bar', x, barY, g => {
          box(g, x - hitSize / 2, barY - hitSize / 2, hitSize, hitSize, selected ? {fill: soft, ...highlight} : {fill: rule});
          label(g, x, barY + 5, item.id);
        }),
      ];
    }
    function snap() {
      motions.forEach(animation => animation.cancel());
      motions = [];
      flight.replaceChildren();
    }
    function render(message = '') {
      syncReset();
      cards.forEach((card, i) => {
        const item = strips[i], onGraph = placed.includes(item);
        card.textContent = `${item.id} · ${reading(item)}${onGraph ? ' ✓' : ''}`;
        card.setAttribute('aria-label', onGraph ? `Return strip ${item.id} · ${reading(item)} to the record` :
          `Graph strip ${item.id} · ${reading(item)}`);
      });
      const n = placed.length;
      current.textContent = message || (material ? 'Choose a strip from the record to show it in both graphs.' :
        'Choose a strip from the record to put a cross above its length.');
      equation.textContent = `${n} ${n === 1 ? 'strip' : 'strips'} graphed · ${strips.length - n} still to graph`;
      if (message) status.textContent = `${message} ${equation.textContent}.`;
      marks.replaceChildren();
      const targets = new Map();
      placed.forEach(item => {
        const active = focused === item;
        if (!material && active) {
          const x = axisX(cm, item.value);
          line(marks, x, plotBase - 25 - 34 * level(item, placed), x, plotBase, {stroke: accent, ...dashed});
        }
        targets.set(item, drawMarks(marks, item, level(item, placed), active));
      });
      return targets;
    }
    function animate(nodes, card, returning) {
      const matrix = art.getScreenCTM();
      if (!matrix) return;
      const {left, top, width, height} = card.getBoundingClientRect();
      const from = new DOMPoint(left + width / 2, top + height / 2).matrixTransform(matrix.inverse());
      nodes.forEach(({g, x, y}) => {
        const start = {transform: `translate(${from.x - x}px, ${from.y - y}px) scale(.7)`, opacity: .25};
        const end = {transform: 'translate(0, 0) scale(1)', opacity: 1};
        g.style.transformOrigin = `${x}px ${y}px`;
        const animation = g.animate(returning ? [end, start] : [start, end], {duration: 280, easing: 'ease-out'});
        animation.onfinish = () => {
          if (returning) g.remove();
          motions = without(motions, animation);
          syncReset();
        };
        motions.push(animation);
      });
      syncReset();
    }
    function transfer(item, card) {
      snap();
      const returning = placed.includes(item);
      const oldLevel = level(item, placed);
      placed = returning ? without(placed, item) : [...placed, item];
      focused = returning ? null : item;
      const stackSize = placed.filter(other => key(other) === key(item)).length;
      const placement = material ? `Strip ${item.id} adds one ${reading(item).toLowerCase()} symbol and one matching bar unit.` :
        `Strip ${item.id} (${materials[item.category].toLowerCase()}) adds a cross above ${reading(item)}. ` +
        (stackSize > 1 ? `${stackSize} strips share that length.` : '');
      const targets = render(returning ? `Strip ${item.id} (${reading(item)}) is back in the record.` : placement.trim());
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animate(returning ? drawMarks(flight, item, oldLevel, true) : targets.get(item), card, returning);
      }
    }
    render();
    return () => {
      snap(); placed = []; focused = null;
      render();
      status.textContent = `Reset. ${current.textContent}`;
    };
  }

  function plot(parts, config) {
    const {items, labels, low, unit, interval, noun} = config;
    const b = board(parts, 353);
    const base = 295;
    const plotTop = 180;
    const recordPoint = i => { const [x, y] = trayPoint(i); return [x, y - 55]; };
    // Keep the crosses on their true ticks. At the crowded/outer ticks,
    // offset the hit cells instead of stretching the scale or covering a neighbor.
    const hitCenters = config === yard ? {3: 114, 4: 174, 6: 234} : null;
    let placed = [], selected = items[0];
    const length = item => labels[item.value - low];
    const reading = item => {
      const equivalent = config === yard ? {4: ' (½ yard)', 6: ' (¾ yard)'}[item.value] ?? '' : '';
      return `${length(item)} ${unit}${equivalent}`;
    };
    function paint(g, found = placed, chosen = selected) {
      label(g, 160, 17, `Measured ${noun}s`);
      drawTray(g, items, item => found.includes(item), [chosen], item => `${length(item)} ${unit}`, recordPoint);
      label(g, 160, 167, `One cross for each ${noun}`);
      if (found.includes(chosen)) {
        const x = axisX(config, chosen.value);
        line(g, x, plotTop, x, base, {stroke: accent, ...dashed});
      }
      const marks = plotMarks(g, config, found, chosen, base);
      axis(g, config, base);
      label(g, 160, 345, `One tick-step: ${interval}`);
      return marks;
    }
    function choose(item) { selected = item; render(true); }
    function move(item, dest) {
      const onPlot = placed.includes(item);
      if (dest === 'tray' && onPlot) {
        const next = without(placed, item);
        return propose(`Return ${item.id} (${reading(item)}) to the tray.`, g => paint(g, next, item), () => { placed = next; choose(item); });
      }
      if (onPlot) return reject(`${item.id} already has a cross. Return it to the tray first.`);
      if (dest === 'tray') return reject(`${item.id} is already in the tray.`);
      if (dest !== item.value) return reject(`${item.id} belongs at ${reading(item)}.`);
      const next = [...placed, item];
      return propose(`${item.id} to ${reading(item)}.`, g => paint(g, next, item), () => {
        const [x, y] = recordPoint(items.indexOf(item));
        const level = placed.filter(other => other.value === item.value).length;
        placed = next; choose(item);
        b.move(`[data-observation="${item.id}"]`, x - axisX(config, item.value), y - (base - 23 - pitch * level));
      });
    }
    function drop(item, p) {
      if (inside(p, 5, 25, 310, 125)) return placed.includes(item) ? move(item, 'tray') : reject('Drop the card above its length tick.');
      if (!inside(p, 5, plotTop, 310, base + 26 - plotTop)) return reject('Drop above a length tick or back in the tray.');
      const index = Math.round((p.x - 20) * (labels.length - 1) / 280);
      if (index < 0 || index >= labels.length) return reject('Drop above a marked length tick.');
      return move(item, index + low);
    }
    const choices = items.map(item => b.control(item.id, () => choose(item), false));
    const run = result => result.apply ? result.apply() : b.limit(result.message);
    const ticks = labels.map((text, i) => b.control(`Place at ${text} ${unit}`, () => run(move(selected, i + low))));
    const back = b.control('Return cross to tray', () => run(move(selected, 'tray')));
    function render(announce) {
      const onPlot = placed.includes(selected);
      back.setAttribute('aria-disabled', String(!onPlot));
      ticks.forEach(node => node.setAttribute('aria-disabled', String(onPlot)));
      choices.forEach((node, i) => {
        const item = items[i];
        node.setAttribute('aria-label', `Select ${noun} ${item.id}, ${reading(item)}, ${placed.includes(item) ? 'on plot' : 'in tray'}`);
        b.select(node, item === selected);
      });
      let marks;
      b.draw(g => { marks = paint(g); }, () => {
        const hit = (item, x, y, w, h) => b.hit(x, y, w, h, () => choose(item), [() => item, drop, commit]);
        items.forEach((item, i) => {
          if (!placed.includes(item)) {
            const [x, y] = recordPoint(i);
            hit(item, ...hitCell(x, y));
          }
        });
        marks.forEach(({item, x, y}) => {
          const center = hitCenters?.[item.value] ?? ui.clamp(x, hitSize / 2, 320 - hitSize / 2);
          hit(item, ...hitCell(center, y));
        });
      });
      b.report(`${selected.id}: ${reading(selected)}, ${onPlot ? `read straight down from its cross. ${placed.filter(item => item.value === selected.value).length} at this length` : 'in the tray'}. Each stack counts observations, not units of length.`,
        `${placed.length} ${placed.length === 1 ? 'cross' : 'crosses'} + ${items.length - placed.length} in the tray = ${items.length} ${noun}s.`, announce, placed.length > 0 || selected !== items[0]);
    }
    render();
    return () => { placed = []; selected = items[0]; render(true); };
  }

  function round(parts) {
    const b = board(parts, 617);
    const x = tenths => 65 + 2.9 * tenths;
    const rowY = i => 100 + pitch * i;
    const last = rowY(strips.length - 1);
    const endpointHit = (item, i) => hitCell(Math.min(x(item.end), 320 - hitSize / 2), rowY(i));
    const floor = item => Math.floor(item.end / 10);
    const near = item => item.value;
    const distance = (item, mark) => Math.abs(item.end - 10 * mark);
    let selected = strips[1], mark = null, seen = [], readings = new Set();
    function paint(g, item = selected, inspected = mark, compared = seen) {
      label(g, 160, 40, 'Centimeters from the same zero');
      const y = rowY(strips.indexOf(item));
      box(g, 5, y - 13, 310, 39, {fill: soft, ...highlight, rx: 4});
      steps(9, i => {
        const vx = x(i * 10);
        line(g, vx, 69, vx, last + 36, {stroke: i ? 'var(--boundary)' : ink, ...(i ? dashed : {})});
        label(g, vx, 64, String(i));
      });
      strips.forEach((strip, i) => {
        const cy = rowY(i);
        label(g, 10, cy + 5, strip.id, left);
        box(g, x(0), cy - 7, x(strip.end) - x(0), 14, {fill: strip === item ? soft : rule, ...(strip === item ? highlight : {})});
        if (readings.has(strip)) label(g, 40, cy + 5, `${near(strip)}`, {style: 'font-size:15px'});
      });
      label(g, 160, last + 58, `${item.id} · ${materials[item.category]} · ${readings.has(item) ? `rounded to ${near(item)} cm` : 'not yet rounded'}`);
      const lowerMark = floor(item);
      label(g, 78, last + 92, `To ${lowerMark} cm`);
      label(g, 242, last + 92, `To ${lowerMark + 1} cm`);
      [lowerMark, lowerMark + 1].forEach((k, side) => {
        if (!compared.includes(k)) return;
        const end = x(item.end), tick = x(k * 10);
        const offset = side ? -10 : 10;
        const foot = y + offset;
        path(g, `M${end} ${foot}v${offset}H${tick}v${-offset}`, {'data-gap-to': k, ...(k === inspected ? highlight : {})});
        label(g, side ? 242 : 78, last + 119, `${distance(item, k) / 10} cm`);
      });
    }
    function choose(item) {
      if (item === selected) return;
      selected = item; mark = null; seen = []; render(true);
    }
    function compare(to) {
      const added = !seen.includes(to);
      mark = to; if (added) seen = [...seen, to]; render(true);
      if (added) b.stroke(`[data-gap-to="${to}"]`);
    }
    const choices = strips.map(item => b.control(item.id, () => choose(item), false));
    const lower = b.control('Compare lower mark', () => compare(floor(selected)), false);
    const upper = b.control('Compare upper mark', () => compare(floor(selected) + 1), false);
    const record = b.control('Record closer reading', () => {
      if (mark !== near(selected)) return b.limit(`${mark} cm is farther from ${selected.end / 10} cm. Compare the other neighbor before recording.`);
      readings.add(selected); render(true);
    });
    function render(announce) {
      choices.forEach((node, i) => {
        const item = strips[i];
        b.select(node, item === selected);
        node.setAttribute('aria-label', `Select strip ${item.id}, ${materials[item.category]}, ${item.end / 10} centimeters`);
      });
      lower.textContent = `Compare ${floor(selected)} cm (lower)`;
      upper.textContent = `Compare ${floor(selected) + 1} cm (upper)`;
      b.select(lower, mark === floor(selected)); b.select(upper, mark === floor(selected) + 1);
      record.setAttribute('aria-disabled', String(mark === null || readings.has(selected)));
      record.textContent = readings.has(selected) ? 'Reading recorded' : mark === null ? 'Record closer reading' : `Record ${mark} cm`;
      b.draw(paint, () => strips.forEach((item, i) => b.hit(...endpointHit(item, i), () => choose(item))));
      const read = readings.has(selected) ? ` Rounded reading: ${near(selected)} cm.` : '';
      const math = mark === null ? 'Choose a neighboring centimeter mark to see the distance.'
        : `${[...seen].sort((a, b) => a - b).map(k => `${distance(selected, k) / 10} cm to ${k} cm (${k === near(selected) ? 'closer' : 'farther'})`).join('; ')}.`;
      b.report(`${selected.id} · ${materials[selected.category]} · exact endpoint ${selected.end / 10} cm.${read}`, math, announce,
        selected !== strips[1] || mark !== null || readings.size > 0);
    }
    render();
    return () => { readings = new Set(); selected = strips[1]; mark = null; seen = []; render(true); };
  }

  function scaled(parts) {
    const names = ['Robin', 'Finch', 'Wren', 'Jay'];
    const ids = [...'RFWRJFRWFRWRFJRFRWRF'].map((letter, i) => ({id: String(i + 1), category: 'RFWJ'.indexOf(letter)}));
    const barBaseline = 538;
    const b = board(parts, barBaseline + 33);
    b.frame.querySelector('svg').style.overflow = 'visible'; // Pair marks can originate at their record cards.
    const records = ui.element(parts.scene, 'div', 'representation-actions');
    records.setAttribute('role', 'group');
    records.setAttribute('aria-label', 'Numbered sightings');
    Object.assign(records.style, {display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(48px,1fr))', maxWidth: '360px'});
    const legend = ui.element(parts.scene, 'p', '', 'R: Robin · F: Finch · W: Wren · J: Jay');
    parts.scene.insertBefore(legend, b.frame);
    parts.scene.insertBefore(records, b.frame);
    parts.scene.insertBefore(b.response, b.frame);
    let staged = [], pairs = [], selectedPair = null;
    const used = item => pairs.some(pair => pair.includes(item));
    const keyY = 23;
    const rowY = i => 68 + i * pitch;
    const dotX = i => 100 + i * hitSize;
    const lanes = set => names.map((_, i) => set.filter(pair => pair[0].category === i));
    const cap = [4, 3, 2, 1];
    const tokenText = item => names[item.category][0];
    const pairText = pair => pair.map(item => item.id).join('·');
    function paint(g) {
      label(g, 160, keyY, 'One dot or bar step = 2 sightings');
      const groups = lanes(pairs);
      groups.forEach((group, i) => {
        const y = rowY(i);
        box(g, 8, y - hitSize / 2, 304, hitSize, {rx: 4, ...dashed});
        label(g, 17, y + 5, names[i], left);
        steps(cap[i], n => {
          const x = dotX(n);
          const pair = group[n];
          if (!pair) box(g, x - 20, y - 13, 41, 26, {rx: 4, ...dashed, stroke: rule});
          else {
            const dot = ui.svg(g, 'g', {'data-picture-pair': pairText(pair)});
            if (selectedPair === pair) box(dot, x - 19, y - 16, 39, 32, {rx: 4, fill: soft, ...highlight});
            ui.svg(dot, 'circle', {cx: x, cy: y - 6, r: 4, fill: ink});
            label(dot, x, y + 11, pairText(pair), {style: 'font-size:13px'});
          }
        });
      });
      drawBars(g, groups, names, 4, 2, barBaseline, selectedPair, (art, pair, x, y) => {
        const unit = art.lastElementChild; // The just-drawn bar interval and its record IDs move together.
        const mark = ui.svg(art, 'g', {'data-bar-pair': pairText(pair)});
        mark.append(unit);
        label(mark, x, y, pairText(pair), {style: 'font-size:13px'});
      });
    }
    function choose(item) {
      if (used(item)) { selectedPair = pairs.find(pair => pair.includes(item)); render(true); return; }
      if (staged.includes(item)) staged = without(staged, item);
      else if (staged.length && staged[0].category !== item.category) return b.limit('Pick two sightings of the same bird.');
      else if (staged.length === 2) return b.limit('Two are staged. Place them, or clear the staged pair.');
      else staged = [...staged, item];
      selectedPair = null;
      render(true);
    }
    const choices = ids.map(item => {
      const card = b.control('', () => choose(item), false, records);
      card.style.paddingInline = '.25rem';
      return card;
    });
    const add = b.control('Choose two matching sightings', () => {
      const pair = staged;
      const category = pair[0].category, level = lanes(pairs)[category].length;
      pairs = [...pairs, pair]; selectedPair = pair; staged = []; render(true);
      b.fromCard(`[data-picture-pair="${pairText(pair)}"]`, add, dotX(level), rowY(category));
      b.fromCard(`[data-bar-pair="${pairText(pair)}"]`, add, 36 + 68 * (category + .5), barBaseline - hitSize * (level + .5));
    }, undefined, records);
    add.style.gridColumn = '1 / -1';
    const clear = b.control('Clear staged sightings', () => { staged = []; render(true); });
    const undo = b.control('Return highlighted pair', () => {
      const pair = selectedPair ?? pairs.at(-1);
      if (!pair) return b.limit('No pair has been placed yet.');
      pairs = without(pairs, pair); selectedPair = null; render(true);
    });
    function render(announce) {
      choices.forEach((node, i) => {
        const item = ids[i], grouped = used(item);
        node.textContent = `${tokenText(item)}${item.id}${grouped ? ' ✓' : ''}`;
        node.setAttribute('aria-label', `${grouped ? 'Inspect grouped' : 'Stage or unstage'} sighting ${item.id}, ${names[item.category]}`);
        b.select(node, staged.includes(item) || Boolean(selectedPair?.includes(item)));
      });
      add.textContent = staged.length === 2 ? `Graph pair ${pairText(staged)} (${names[staged[0].category]})` : 'Choose two matching sightings';
      add.setAttribute('aria-disabled', String(staged.length !== 2));
      clear.setAttribute('aria-disabled', String(!staged.length));
      undo.setAttribute('aria-disabled', String(!pairs.length));
      undo.textContent = selectedPair ? 'Return highlighted pair' : 'Return last pair';
      b.draw(paint, () => {
        lanes(pairs).forEach((group, i) => group.forEach((pair, j) => {
          const inspect = () => { selectedPair = pair; render(true); };
          b.hit(...hitCell(dotX(j), rowY(i)), inspect);
          b.hit(...barHit(i, j, barBaseline), inspect);
        }));
      });
      const stagedText = staged.length ? ` Staged: ${staged.map(item => `${item.id} (${names[item.category]})`).join(', ')}. Not counted until placed.` : '';
      const focus = selectedPair ? ` Highlighted: ${names[selectedPair[0].category]} sightings ${selectedPair.map(item => item.id).join(' and ')} share one dot and one bar step.` : '';
      b.report(`${lanes(pairs).map((group, i) => `${names[i]}: ${group.length * 2}`).join(', ')} sightings grouped.${stagedText}${focus}`,
        `${pairs.length} ${pairs.length === 1 ? 'pair' : 'pairs'} × 2 sightings per pair = ${pairs.length * 2} in the graphs; ${20 - pairs.length * 2} still in the record.`, announce, pairs.length > 0 || staged.length > 0);
    }
    render();
    return () => { staged = []; pairs = []; selectedPair = null; render(true); };
  }

  function gap(parts) {
    const b = board(parts, 327);
    const y = value => 266 - 27 * value;
    const x = 170;
    let stepsTaken = 0;
    function paint(g, count = stepsTaken) {
      label(g, 66, 28, 'Sightings');
      label(g, 224, 28, 'Gap track');
      steps(5, i => {
        const cy = y(i * 2);
        label(g, 22, cy + 5, String(i * 2));
        line(g, 37, cy, 141, cy, {stroke: i ? rule : ink});
      });
      [[48, 6, 'Finch'], [101, 2, 'Jay']].forEach(([cx, value, name]) => {
        steps(value / 2, i => box(g, cx, y(i * 2 + 2), 31, 54, {fill: rule}));
        line(g, cx + 31, y(value), x + 12, y(value), {...dashed});
        label(g, cx + 15, 289, name);
      });
      line(g, x, y(2), x, y(6), {...dashed});
      steps(3, i => line(g, x - 8, y(2 + i * 2), x + 12, y(2 + i * 2)));
      const cursor = y(2 + 2 * count);
      const marker = ui.svg(g, 'g', {'data-gap-cursor': ''});
      line(marker, x, cursor, x + 33, cursor, highlight);
      ui.svg(marker, 'circle', {cx: x + 33, cy: cursor, r: 5, fill: soft, ...highlight});
      if (count) {
        const end = cursor;
        path(g, `M224 ${y(2)}h14V${end}h-14`, highlight);
        steps(count, i => label(g, 278, y(3 + i * 2) + 5, '+2'));
        label(g, 262, 283, `${count} ${count === 1 ? 'step' : 'steps'}`);
        if (count === 2) label(g, 252, 308, '4 sightings');
      }
    }
    function change(count, animated = false) {
      const previous = stepsTaken;
      stepsTaken = count; render(true);
      if (animated) b.move('[data-gap-cursor]', 0, y(2 + 2 * previous) - y(2 + 2 * count));
    }
    function drop(from, p) {
      if (!inside(p, x - 40, y(6) - 22, 80, y(2) - y(6) + 44)) return reject('Stay on the gap track between 2 and 6.');
      const index = ui.clamp(Math.round((y(2) - p.y) / 54), 0, 2);
      if (index === from || Math.abs(index - from) !== 1) return reject('Slide one interval at a time, to the next line.');
      return propose(`Cursor at ${2 + index * 2} sightings.`, g => paint(g, index), () => change(index));
    }
    const tab = b.tab('Slide up or down one gap interval', '↕', x, y(2), () => stepsTaken, drop, commit);
    const up = b.control('Trace 2 sightings higher', () => change(stepsTaken + 1, true));
    const down = b.control('Undo 2 sightings of the gap', () => change(stepsTaken - 1, true));
    function render(announce) {
      b.place(tab, x, y(2 + 2 * stepsTaken));
      up.setAttribute('aria-disabled', String(stepsTaken === 2));
      down.setAttribute('aria-disabled', String(stepsTaken === 0));
      b.draw(paint);
      b.report(`Finch: 6 sightings. Jay: 2. Cursor at ${2 + stepsTaken * 2}; ${stepsTaken} of 2 gap intervals traced.`, stepsTaken === 2
        ? '6 − 2 = 4 fewer Jay sightings. Check: 2 + 4 = 6.' : `${stepsTaken} × 2 sightings per step = ${stepsTaken * 2} sightings traced so far.`, announce, stepsTaken !== 0);
    }
    render();
    return () => change(0);
  }

  function join(parts) {
    const b = board(parts, 424);
    const halves = ribbons.filter(item => item.value === 4);
    const length = axisX(yard, 4) - axisX(yard, 0);
    const start = axisX(yard, 0);
    const plotBase = 148;
    const trayY = 218, rulerY = 308, rulerBase = 366;
    const ribbonHit = (slot, y, wide = length) => [start + length * slot, y + 16 - hitSize / 2, wide, hitSize];
    let joined = [], selected = halves[0];
    function segment(g, x, y, item, chosen) {
      const strip = ui.svg(g, 'g', {'data-ribbon': item.id});
      box(strip, x, y, length, 32, {fill: soft, ...(chosen === item ? highlight : {})});
      steps(3, i => line(strip, x + (i + 1) * length / 4, y + 23, x + (i + 1) * length / 4, y + 32));
      label(strip, x + length / 2, y + 20, `${item.id} · 4/8 yd`);
    }
    function paint(g, placed = joined, chosen = selected) {
      label(g, 160, 31, 'One cross for each ribbon');
      plotMarks(g, yard, ribbons, chosen, plotBase, item => halves.includes(item));
      axis(g, yard, plotBase);
      label(g, 160, 196, 'Half-yard ribbons');
      halves.forEach((item, i) => {
        const x = start + i * length;
        if (placed.includes(item)) box(g, x, trayY, length, 32, {fill: surface, ...dashed});
        else segment(g, x, trayY, item, chosen);
      });
      label(g, 160, 283, 'Join from zero');
      steps(2, i => {
        const x = start + i * length;
        box(g, x, rulerY, length, 32, {fill: surface, ...dashed});
        if (placed[i]) segment(g, x, rulerY, placed[i], chosen);
        else label(g, x + length / 2, rulerY + 20, `Slot ${i + 1}`);
      });
      line(g, start + length, rulerY - 5, start + length, rulerBase, {stroke: accent, 'stroke-width': 2});
      axis(g, yard, rulerBase, ['0', '', '', '', '4/8', '', '', '', '1']);
      label(g, 160, 414, 'Yards · 8 equal eighths');
    }
    function choose(item) { selected = item; render(true); }
    function move(item, slot, animate = false) {
      const from = joined.indexOf(item);
      if (from >= 0 && slot !== 'tray') return reject(`${item.id} is already on the yard ruler. Return it to the tray first.`);
      if (from < 0 && slot !== joined.length) return reject(joined.length ? 'Place the partner beside the first ribbon, at 4/8.' : 'Place the first ribbon at zero.');
      const next = from < 0 ? [...joined, item] : without(joined, item);
      const message = from < 0 ? `${item.id} spans ${slot ? '4/8 to 1 yard' : '0 to 4/8 yard'}.` : `Return ${item.id} to the tray.${from === 0 && next.length ? ' The remaining ribbon snaps to zero.' : ''}`;
      return propose(message, g => paint(g, next, item), () => {
        const prior = joined;
        joined = next; choose(item);
        halves.forEach((ribbon, i) => {
          const a = prior.indexOf(ribbon), z = next.indexOf(ribbon);
          if (a === z || (!animate && ribbon === item)) return;
          b.move(`[data-ribbon="${ribbon.id}"]`, ((a < 0 ? i : a) - (z < 0 ? i : z)) * length,
            (a < 0 ? trayY : rulerY) - (z < 0 ? trayY : rulerY));
        });
      });
    }
    function drop(item, p) {
      if (inside(p, ...ribbonHit(0, trayY, 2 * length))) return joined.includes(item) ? move(item, 'tray') : reject('Drag to the yard ruler below.');
      if (!inside(p, ...ribbonHit(0, rulerY, 2 * length))) return reject('Drop in the next open yard slot, or return to the tray.');
      return move(item, p.x < start + length ? 0 : 1);
    }
    const choices = halves.map(item => b.control(`Select ribbon ${item.id}`, () => choose(item), false));
    const run = result => result.apply ? result.apply() : b.limit(result.message);
    const place = b.control('Place at zero', () => run(move(selected, joined.length, true)));
    const back = b.control('Return selected ribbon', () => run(move(selected, 'tray', true)));
    function render(announce) {
      choices.forEach((node, i) => b.select(node, selected === halves[i]));
      const already = joined.includes(selected);
      place.textContent = joined.length === 2 ? 'Both ribbons joined' : joined.length ? `Place ${selected.id} at 4/8 yard` : `Place ${selected.id} at zero`;
      back.textContent = `Return ribbon ${selected.id}`;
      place.setAttribute('aria-disabled', String(already));
      back.setAttribute('aria-disabled', String(!already));
      b.draw(paint, () => halves.forEach((item, i) => {
        const drag = [() => item, drop, commit];
        const y = plotBase - 23 - i * pitch;
        b.hit(...hitCell(axisX(yard, 4), y), () => choose(item));
        const slot = joined.indexOf(item);
        b.hit(...ribbonHit(slot < 0 ? i : slot, slot < 0 ? trayY : rulerY), () => choose(item), drag);
      }));
      const where = joined.map((item, i) => `${item.id} from ${i ? '4/8 to 1' : '0 to 4/8'}`).join('; ');
      b.report(`Ribbon ${selected.id} selected at 4/8 yard on the plot. ${where ? `On the yard ruler: ${where}.` : 'The yard ruler is empty.'}`,
        joined.length === 2 ? '4/8 + 4/8 = 8/8 = 1 yard. The ribbons touch at the seam without overlapping.'
          : joined.length ? 'One ribbon spans 4/8 yard.' : 'Each cross at 4/8 yard represents one half-yard ribbon.', announce, joined.length > 0 || selected !== halves[0]);
    }
    render();
    return () => { joined = []; choose(halves[0]); };
  }

  const lineSpec = config => ({
    title: `Place one cross per ${config.noun}`,
    instruction: `Where does a ${config.noun} of this length go on the plot? Drag its card to a tick or select it and choose a length. Tap a cross and read straight down to recover its length.`,
    setup: parts => plot(parts, config),
  });
  return {
    'sort-observation-to-category-opening': {
      title: 'Move a visit into its bird column',
      instruction: 'How many visits did each bird make? Drag a visit card or select it and choose a bird column. Turn off visit numbers to see what the graph still tells you without the visit order.',
      setup: sortVisits,
    },
    'tally-bundles-of-five': {
      title: 'Make two tally bundles',
      instruction: 'Why does a crossed bundle count as five visits? Tally each visit in turn. Watch the fifth and tenth strokes, then undo one to see what changes.',
      setup: tally,
    },
    'match-two-category-counts': {
      title: 'Give each visit a partner',
      instruction: 'How many Robin visits have no partner? Choose a second bird, then match one visit from each bird at a time. Compare the visits left without a partner.',
      setup: match,
    },
    'round-a-measured-endpoint': {
      title: 'Find the closer centimeter mark',
      instruction: 'Can two different lengths round to the same centimeter? Tap an endpoint or pick its letter. Compare both neighboring marks, then record the closer one.',
      setup: round,
    },
    'place-one-observation-on-a-line-plot-lengths': {
      title: 'Show each length with a cross',
      instruction: 'What happens when two strips have the same length? Choose a strip to graph it; choose it again to return it.',
      setup: parts => stripDisplay(parts, false),
    },
    'sort-observation-to-category-graph-materials': {
      title: 'Show a strip in two material graphs',
      instruction: 'How can two graphs show the same strip? Choose a strip to graph it; choose it again to return it.',
      setup: parts => stripDisplay(parts, true),
    },
    'group-sightings-by-graph-key': {
      title: 'Build the pairs behind the graph key',
      instruction: 'How can one dot count two sightings? Pick two records for the same bird and graph them as a pair. Tap either graph mark to see its two records.',
      setup: scaled,
    },
    'measure-a-scaled-bar-gap': {
      title: 'Trace the gap between Finch and Jay',
      instruction: 'How many fewer Jay sightings were there? Trace from the top of the Jay bar to the top of the Finch bar. Each space adds two sightings.',
      setup: gap,
    },
    'place-one-observation-on-a-line-read-the-line-plot': lineSpec(inch),
    'place-one-observation-on-a-line-opening': lineSpec(yard),
    'join-ribbons-from-selected-marks': {
      title: 'Join the two half-yard ribbons',
      instruction: 'How long are the two half-yard ribbons end to end? Tap A or B on the plot to find its ribbon. Move the ribbon itself to the next open slot, or use Place. The crosses stay on the plot.',
      setup: join,
    },
  };
}
