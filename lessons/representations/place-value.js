const places = ['Hundreds', 'Tens', 'Ones'];
const units = ['flat', 'rod', 'single'];
const weights = [100, 10, 1];
const value = counts => counts.reduce((sum, count, i) => sum + count * weights[i], 0);
const expanded = counts => counts.map((count, i) => count * weights[i]).join(' + ');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const ink = 'var(--ink)', action = 'var(--action-ink)', soft = 'var(--soft)', surface = 'var(--surface)';
const translate = (x, y) => `translate(${x} ${y})`;

export function specifications(ui) {
  const {element, svg, svgLabel, setAttributes, diagram, button, grip, interrupt} = ui;
  const rect = (parent, x, y, width, height, attrs = {}) => svg(parent, 'rect', {x, y, width, height, ...attrs});
  const label = (parent, x, y, text = '', size = 16, attrs = {}) => {
    const node = svgLabel(parent, x, y, text);
    node.style.fontSize = `${size}px`;
    setAttributes(node, attrs);
    return node;
  };
  const line = (parent, d, attrs = {}) => svg(parent, 'path', {d, fill: 'none', stroke: ink, ...attrs});
  const put = (node, text) => { node.textContent = text; };
  function well(art, x, y, w, h, name) {
    const box = rect(art, x, y, w, h, {rx: 4, fill: surface, stroke: 'var(--boundary)', 'data-place-target': name});
    return {box, hit: p => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h};
  }
  function mark(box, active) {
    setAttributes(box, {fill: active ? soft : surface, stroke: active ? action : 'var(--boundary)', 'stroke-width': active ? 2 : 1});
  }
  function modeGroup(context, name) {
    const group = element(context.scene, 'div', 'representation-actions');
    setAttributes(group, {role: 'group', 'aria-label': name});
    return group;
  }
  function control(parent, name, run) {
    const key = button(parent, 'place-action', name);
    key.addEventListener('click', run);
    return key;
  }
  function keepFocus(keys, focused) {
    if (!keys.some(key => key.disabled && key === focused)) return;
    keys.find(key => !key.disabled)?.focus({preventScroll: true});
  }
  function readout(context, current, equation, announce) {
    put(context.current, current);
    put(context.equation, equation);
    if (announce) put(context.status, `${current} ${equation}`);
  }

  // Capture the displayed position, not the previous logical destination, on reversal.
  function movement(context, art, changed) {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const active = new Map();
    const sync = () => context.setResetAvailable(changed() || active.size > 0);
    function cancel() { active.forEach(anim => anim.cancel()); active.clear(); }
    preference.addEventListener('change', () => { if (preference.matches) { cancel(); sync(); } });
    function at(node) {
      const {e, f} = art.getCTM().inverse().multiply(node.getCTM());
      return [e, f];
    }
    function move(node, x, y, animated, start) {
      const before = animated && !preference.matches ? start ?? at(node) : null;
      active.get(node)?.cancel();
      active.delete(node);
      node.setAttribute('transform', translate(x, y));
      if (!before || Math.hypot(before[0] - x, before[1] - y) < .01) return;
      const to = ([a, b]) => `translate(${a}px, ${b}px)`;
      const anim = node.animate([{transform: to(before)}, {transform: to([x, y])}],
        {duration: 380, easing: 'ease-in-out', fill: 'backwards'});
      active.set(node, anim);
      anim.onfinish = () => { if (active.get(node) === anim) { active.delete(node); sync(); } };
    }
    function take(node) {
      const start = at(node);
      active.get(node)?.cancel();
      active.delete(node);
      return start;
    }
    return {move, take, cancel, sync};
  }

  // The held piece itself follows the pointer. Quantity and labels commit only on release.
  function direct(view, context, motion, piece, route, commit, recover) {
    grip(piece, event => {
      const p = view.point(event), start = motion.take(piece);
      piece.setAttribute('transform', translate(...start));
      return {...route(), start, pointer: p};
    }, [view.frame], {
      preview(drag, event, moved) {
        if (!moved) return;
        const p = view.point(event);
        drag.last = [drag.start[0] + p.x - drag.pointer.x, drag.start[1] + p.y - drag.pointer.y];
        piece.setAttribute('transform', translate(...drag.last));
        mark(drag.target.box, drag.target.hit(p));
        context.describePreview(drag.target.hit(p) ? drag.result : drag.hint);
      },
      clear(drag) {
        mark(drag.target.box, false);
        context.describePreview('');
        recover();
      },
      finish(drag, event, moved) {
        if (!moved || !drag.target.hit(view.point(event))) return false;
        commit(drag.last);
        return false;
      },
    });
  }

  // The cell is the same size in a flat, in a rod and on its own.
  function block(parent, place, cell) {
    const wide = (place === 0 ? 10 : 1) * cell;
    const tall = (place === 2 ? 1 : 10) * cell;
    rect(parent, 0, 0, wide, tall, {fill: soft, stroke: ink, 'stroke-width': .8});
    let grid = '';
    for (let i = 1; i < 10; i++) {
      if (place === 0) grid += `M${i * cell} 0v${tall}`;
      if (place !== 2) grid += `M0 ${i * cell}h${wide}`;
    }
    if (grid) line(parent, grid, {'stroke-width': .45});
    return [wide / 2, tall / 2];
  }
  function sticks(parent, bundle) {
    const count = bundle ? 10 : 1;
    for (let i = 0; i < count; i++) rect(parent, 2 * i, 0, 1.45, 22, {rx: .65, fill: ink, 'data-stick': i + 1});
    if (bundle) rect(parent, -1, 9, 21, 4, {rx: 1, fill: surface, stroke: action, 'data-tie': ''});
    return [count, 11];
  }

  function stock(context, config) {
    const builder = Boolean(config.targets), bundled = Boolean(config.bundleMode);
    let selected = 0, feedback = '';
    const names = builder ? places : places.slice(1);
    const namesOfUnits = builder ? units : ['bundle', 'loose stick'];
    const initial = config.initial ?? [0, 0, 0];
    const w = 304 / names.length, x = i => 8 + w * (i + .5);
    const rowY = [25, builder ? 157 : bundled ? 151 : 125];
    const modes = builder ? modeGroup(context, 'Choose a blueprint') : null;
    const {art, frame} = diagram(context.scene, 'place-stock', rowY[1] + (builder ? 111 : 71));
    const counts = rowY.map((top, row) => {
      const full = bundled && row === 1;
      const align = !builder && !bundled && row === 1;
      label(art, align ? x(1) : 160, top - 7, row === 0 ? 'Tray' : config.reserve, 17);
      return names.map((name, i) => {
        if (row === 1 && config.total[i] === config.floor[i]) return null;
        well(art, full ? 8 : 8 + w * i, top, full ? 304 : w, row === 0 && bundled ? 100 : builder ? 109 : 69,
          `${row === 0 ? 'tray' : 'reserve'} ${name.toLowerCase()}`);
        return label(art, full ? 160 : x(i), top + 18, '', builder ? 15 : 16);
      });
    });
    const inventory = config.total.map((total, i) => Array.from({length: total}, (_, id) => {
      const piece = svg(art, 'g', {'data-stock-unit': `${i}-${id}`});
      const anchor = builder ? block(piece, i, 3.2) : sticks(piece, i === 0);
      if (bundled && id >= 6) label(piece, anchor[0], 34, id + 1, 13);
      return {piece, anchor, id, onTray: id < initial[i]};
    }));
    const countTray = () => inventory.map(items => items.filter(it => it.onTray).length);
    const measure = a => builder ? value(a) : a[0] * 10 + a[1];
    const restore = () => inventory.forEach((items, i) => items.forEach(item => { item.onTray = item.id < initial[i]; }));
    const motion = movement(context, art, () => selected !== 0 || feedback !== '' ||
      inventory.some((items, i) => items.some(it => it.onTray !== (it.id < initial[i]))));
    const blueprints = config.targets?.map(({number}, i) => control(modes, `Build ${number}`, () => {
      if (selected === i) return;
      selected = i;
      feedback = '';
      restore();
      render(true, true);
    }));
    const keys = [];
    function addKey(i, adding, id) {
      const name = id === undefined ? `${adding ? (initial[i] === config.total[i] ? 'Return' : 'Add') : 'Remove'} one ${namesOfUnits[i]}` : `Return bundle ${id + 1}`;
      const get = () => {
        if (!adding && countTray()[i] === config.floor[i]) return null;
        const items = inventory[i].filter(item => item.onTray !== adding);
        return id !== undefined ? items.find(item => item.id === id) : adding ? items[0] : items.at(-1);
      };
      const key = control(context.actions, name, () => {
        const item = get();
        if (!item) return;
        interrupt(frame);
        item.onTray = adding;
        feedback = bundled ? `Bundle ${item.id + 1} ${adding ? 'returned' : 'removed'}. ` : '';
        render(true, true);
      });
      keys.push({key, get});
    }
    names.forEach((_, i) => {
      if (config.total[i] === config.floor[i]) return;
      addKey(i, false);
      if (bundled) for (let id = 6; id < 9; id++) addKey(i, true, id);
      else addKey(i, true);
    });
    function render(animate = false, announce = false) {
      const tray = countTray();
      blueprints?.forEach((key, i) => key.setAttribute('aria-pressed', String(selected === i)));
      const focused = document.activeElement;
      keys.forEach(({key, get}) => { key.disabled = !get(); });
      keepFocus(keys.map(({key}) => key), focused);
      rowY.forEach((top, row) => {
        names.forEach((name, i) => {
          const items = inventory[i].filter(item => item.onTray === (row === 0));
          const cols = builder ? (i === 0 ? 2 : 6) : i === 0 ? 5 : 9;
          const stride = builder ? (i === 0 ? 37 : 12) : i === 0 ? 27 : 13;
          if (counts[row][i]) put(counts[row][i], `${name}: ${items.length}`);
          items.forEach(({piece, anchor, id}, index) => {
            const columnsHere = Math.min(cols, items.length - Math.floor(index / cols) * cols);
            const offset = (index % cols - (columnsHere - 1) / 2) * stride;
            const cx = bundled && row === 1 ? 60 + (id - 6) * 100 : x(i) + offset;
            const cy = top + (builder ? 40 : 35) + (bundled && row === 1 ? 0 : Math.floor(index / cols)) * (builder ? 36 : 31);
            motion.move(piece, cx - anchor[0], cy - anchor[1], animate);
            piece.setAttribute('data-stock-side', row === 0 ? 'tray' : 'reserve');
          });
        });
      });
      const numeral = measure(tray);
      if (builder) {
        const {counts: target, name, number} = config.targets[selected];
        const needs = tray.flatMap((count, i) => target[i] > count ? [plural(target[i] - count, units[i])] : []);
        const extras = tray.flatMap((count, i) => count > target[i] ? [plural(count - target[i], units[i])] : []);
        const next = [extras.length ? `Take out ${extras.join(' and ')}.` : '', needs.length ? `Still needed: ${needs.join(' and ')}.` : ''].filter(Boolean).join(' ');
        readout(context, `Blueprint: ${name} (${number}). ${next || `Built ${number}. The empty place has a zero.`}`, `${expanded(tray)} = ${numeral}`, announce);
      } else {
        const removed = config.total[0] - tray[0];
        const bound = bundled ? removed === 3 ? ' Six bundles stay on the tray.' : ''
          : !tray[1] ? ' The zero means no loose sticks.' : tray[1] === config.total[1] ? ' All the loose sticks are on the tray.' : '';
        const reserve = bundled ? `Removed: ${plural(removed, 'bundle')}, worth ${removed * 10} sticks.` : `Reserve: ${plural(config.total[1] - tray[1], 'loose stick')}.`;
        readout(context, `${feedback}Tray: ${numeral} sticks. ${plural(tray[0], 'tied bundle')} and ${plural(tray[1], 'loose stick')}.${bound} ${reserve}`,
          bundled ? `90 − ${removed * 10} = ${numeral}; ${numeral} + ${removed * 10} = 90` : `${tray[0] * 10} + ${tray[1]} = ${numeral}`, announce);
      }
      motion.sync();
    }
    render();
    return () => { motion.cancel(); selected = 0; feedback = ''; restore(); render(false, true); };
  }

  function compare(context) {
    const modes = modeGroup(context, 'Choose two trays');
    const {art} = diagram(context.scene, 'place-compare', 254);
    const pairs = [[[4, 0, 6], [4, 6, 0]], [[4, 0, 6], [4, 0, 6]], [[4, 0, 6], [4, 0, 7]]];
    const left = i => 10 + i * 100, x = i => left(i) + 50;
    const body = places.map((name, i) => well(art, left(i), 27, 100, 225, name).box);
    places.forEach((name, i) => label(art, x(i), 20, name));
    const holder = svg(art, 'g', {});
    // Move the outline of the column being checked, not a detached arrow.
    const cursor = rect(art, 10, 27, 100, 225, {rx: 5, fill: 'none', stroke: action, 'stroke-width': 2.4, 'pointer-events': 'none'});
    // Keep the moving outline behind the two tray names.
    const backing = {'paint-order': 'stroke', stroke: surface, 'stroke-width': 4, 'stroke-linejoin': 'round'};
    const upper = label(art, 160, 49, '', 15, backing), lower = label(art, 160, 223, '', 15, backing);
    let pair = 0, swapped = false, checked = 0;
    const motion = movement(context, art, () => pair !== 0 || swapped || checked !== 0);
    const trays = () => swapped ? [...pairs[pair]].reverse() : pairs[pair];
    const order = (a, b) => a < b ? '<' : a > b ? '>' : '=';
    const options = pairs.map(([a, b], i) => control(modes, `${value(a)} and ${value(b)}`, () => {
      if (pair !== i) { pair = i; swapped = false; checked = 0; render(true, true); }
    }));
    const next = control(context.actions, 'Check hundreds', () => { checked++; render(true, true); });
    const undo = control(context.actions, 'Undo last check', () => { checked--; render(true, true); });
    const swap = control(context.actions, 'Swap top and bottom', () => { swapped = !swapped; checked = 0; render(true, true); });
    function render(animate = false, announce = false) {
      const [a, b] = trays(), differing = a.findIndex((n, i) => n !== b[i]);
      const finished = checked === 3 || (differing >= 0 && checked > differing);
      const active = Math.min(checked, finished && differing >= 0 ? differing : 2);
      options.forEach((key, i) => key.setAttribute('aria-pressed', String(pair === i)));
      motion.move(cursor, 100 * active, 0, animate);
      const focused = document.activeElement;
      next.disabled = finished;
      undo.disabled = !checked;
      put(next, finished ? 'All needed places checked' : `Check ${places[checked].toLowerCase()}`);
      put(undo, checked ? `Undo ${places[checked - 1].toLowerCase()} check` : 'Undo last check');
      keepFocus([next, undo, swap], focused);
      put(upper, `Top tray · ${value(a)}`);
      put(lower, `Bottom tray · ${value(b)}`);
      holder.replaceChildren();
      places.forEach((name, i) => {
        const state = i < checked ? a[i] === b[i] ? 'match' : 'difference' : finished ? 'not needed' : i === active ? 'current' : 'waiting';
        body[i].setAttribute('data-comparison', state);
        const positions = [a, b].map((counts, row) => {
          const y = row === 0 ? 65 : 187;
          const stride = [22, 11, 11][i];
          if (!counts[i]) label(holder, x(i), y + 16, '0');
          return Array.from({length: counts[i]}, (_, j) => {
            const size = i === 0 ? 21 : 2.1;
            const cx = x(i) + (j - (counts[i] - 1) / 2) * stride;
            const piece = svg(holder, 'g', {transform: translate(cx - size / 2, i === 2 ? y + 10 : y), 'data-compare-unit': `${swapped ? 1 - row : row}-${i}-${j}`});
            block(piece, i, 2.1);
            return cx;
          });
        });
        if (state === 'match') {
          const [topEdge, bottomEdge] = i === 2 ? [77.1, 197] : [86, 187];
          positions[0].forEach((cx, j) => line(holder, `M${cx} ${topEdge}L${positions[1][j]} ${bottomEdge}`, {'stroke-dasharray': '3 2', stroke: action, 'data-match-link': i}));
          rect(holder, x(i) - 35, 107, 70, 23, {rx: 4, fill: surface, stroke: 'var(--boundary)'});
        }
        const text = {match: 'Match', difference: `${a[i]} ${order(a[i], b[i])} ${b[i]}`, 'not needed': 'Not needed', current: 'Check here'}[state];
        if (text) label(holder, x(i), 124, text, 15);
        label(holder, x(i), 239, `${a[i]} and ${b[i]}`, 15);
      });
      const matched = checked ? `${places.slice(0, finished && differing >= 0 ? differing : checked).join(' and ')} match. ` : '';
      const sign = order(value(a), value(b));
      const detail = finished ? differing < 0 ? 'All three places match.'
        : `${matched}${places[differing]} differ: ${a[differing]} on top and ${b[differing]} on bottom.${differing === 1 ? ' Six tens are sixty ones. Even one ten is more than nine loose ones.' : ''}`
        : `${matched}Check ${places[checked].toLowerCase()} ${checked ? 'next' : 'first'}.`;
      readout(context, detail, finished ? `${value(a)} ${sign} ${value(b)}` : `Compare ${value(a)} and ${value(b)} from the left.`, announce);
      motion.sync();
    }
    render();
    return () => { motion.cancel(); pair = 0; swapped = false; checked = 0; render(false, true); };
  }

  function collect(context, check) {
    const sourceTops = [40, 117], combinedTop = 194, bandTop = 350;
    const view = diagram(context.scene, 'place-collection', check ? 407 : 344);
    const {art} = view;
    const loads = check ? [[3, 6, 8], [2, 5, 7]] : [[2, 7, 8], [1, 4, 6]];
    const measure = check ? 'envelopes' : 'sheets';
    const originName = check ? 'Delivery' : 'Truck';
    const left = i => 10 + 100 * i, x = i => left(i) + 50;
    places.forEach((name, i) => label(art, x(i), 15, name, 15));
    const targetRows = sourceTops.map((y, origin) => {
      label(art, 160, y - 5, `${originName} ${origin + 1} · started with ${value(loads[origin])}`, 15);
      return places.map((name, i) => well(art, left(i), y, 100, 56, `${originName.toLowerCase()} ${origin + 1} ${name.toLowerCase()}`));
    });
    label(art, 160, combinedTop - 5, 'Combined tray', 16);
    const combined = places.map((name, i) => well(art, left(i), combinedTop, 100, 148, `combined ${name.toLowerCase()}`));
    const subtotals = places.map((_, i) => label(art, x(i), combinedTop + 137, '', 15));
    let placed = 0, join = 0;
    const full = () => placed === 63;
    const present = (origin, i) => Boolean(placed & (1 << (origin * 3 + i)));
    const position = (origin, i) => [x(i), present(origin, i) ? combinedTop + 23 + 57 * origin : sourceTops[origin] + 17];
    const motion = movement(context, art, () => placed !== 0 || join !== 0);
    const packs = loads.map((row, origin) => row.map((count, i) => {
      const pack = svg(art, 'g', {'data-load-group': `${origin}-${i}`});
      // Expand away from the other truck’s row so both transfers stay separately touchable.
      rect(pack, -45, origin === 0 ? -33 : -11, 90, 70, {fill: 'transparent'});
      rect(pack, -45, -11, 90, 47, {rx: 4, fill: surface, stroke: ink, 'stroke-dasharray': origin === 1 ? '4 2' : 'none'});
      label(pack, 0, 4, `${origin + 1} · ${count} ${places[i][0]} · ${count * weights[i]}`, 15);
      const widths = [19, 9, 9];
      for (let j = 0; j < count; j++) {
        const px = (j - (count - 1) / 2) * widths[i];
        const unit = svg(pack, 'g', {transform: translate(px, 23), 'data-load-unit': j});
        if (i === 0) rect(unit, -6, -7, 12, 12, {fill: soft, stroke: ink});
        else if (i === 1) rect(unit, -2.25, -9, 4.5, 17, {fill: soft, stroke: ink});
        else svg(unit, 'circle', {cx: 0, cy: 0, r: 3, fill: soft, stroke: ink});
        if (origin === 1) line(unit, i === 0 ? 'M-5 1l8 -7 M-2 4l7 -6' : i === 1 ? 'M-2 -3l4 -3 M-2 4l4 -3' : 'M-2 1l4 -2', {'stroke-width': .8});
      }
      return pack;
    }));
    const nameOf = (origin, i) => `${originName.toLowerCase()} ${origin + 1} ${places[i].toLowerCase()}`;
    const moveKeys = loads.flatMap((row, origin) => row.map((n, i) => {
      const pack = packs[origin][i];
      const transfer = start => {
        placed ^= 1 << (origin * 3 + i);
        join = 0;
        render(true, true, start ? {pack, start} : null);
      };
      direct(view, context, motion, pack, () => ({
        target: present(origin, i) ? targetRows[origin][i] : combined[i],
        hint: `Keep these ${places[i].toLowerCase()} in their column.`,
        result: `${present(origin, i) ? 'Return' : 'Collect'} ${n * weights[i]} ${measure}.`,
      }), transfer, () => { motion.move(pack, ...position(origin, i), false); motion.sync(); });
      return {origin, i, key: control(context.actions, '', () => { interrupt(view.frame); transfer(); })};
    }));
    let band, bandTitle, bars, joinKey, undo;
    if (check) {
      band = svg(art, 'g', {});
      bandTitle = label(band, 160, bandTop + 17, '', 16);
      // One scale: 625 envelopes span 260 units. Only the gaps change when joining.
      bars = [208, 45.76, 6.24].map((length, i) => {
        const group = svg(band, 'g', {'data-subtotal-bar': i});
        rect(group, 0, 0, length, 19, {fill: soft, stroke: ink});
        if (i > 0) line(group, i === 1 ? 'M4 17l10 -15 M17 17l10 -15 M30 17l10 -15' : 'M1 15l4 -10');
        return group;
      });
      joinKey = control(context.actions, 'Join 500 and 110', () => { interrupt(view.frame); join++; render(true, true); });
      undo = control(context.actions, 'Undo last join', () => { interrupt(view.frame); join--; render(true, true); });
    }
    function render(animate = false, announce = false, drag = null) {
      moveKeys.forEach(({origin, i, key}) => {
        const pack = packs[origin][i], back = present(origin, i);
        // Only update the moving piece(s); do not cancel unrelated in-flight transfers.
        if (pack.dataset.loadSide !== (back ? 'combined' : 'source')) motion.move(pack, ...position(origin, i), animate, drag?.pack === pack ? drag.start : undefined);
        pack.dataset.loadSide = back ? 'combined' : 'source';
        put(key, `${back ? 'Return' : 'Collect'} ${nameOf(origin, i)}`);
      });
      const parts = places.map((_, i) => loads.flatMap((row, origin) => present(origin, i) ? [row[i]] : []));
      const counts = parts.map(group => group.reduce((sum, count) => sum + count, 0));
      subtotals.forEach((node, i) => put(node, `${counts[i]} → ${counts[i] * weights[i]}`));
      const details = counts.map((count, i) => {
        const weighted = parts[i].map(n => n * weights[i]);
        return `${places[i]}: ${count} (${weighted.length === 2 ? `${weighted.join(' + ')} = ` : ''}${count * weights[i]} ${measure})`;
      }).join('; ');
      if (check) {
        band.setAttribute('visibility', full() ? 'visible' : 'hidden');
        put(bandTitle, ['500, 110 and 15 envelopes', '610 envelopes, then 15 more', '625 envelopes'][join]);
        const starts = [13, 221 + (join > 0 ? 0 : 14), 266.76 + (join > 0 ? 0 : 14) + (join > 1 ? 0 : 14)];
        bars.forEach((bar, i) => motion.move(bar, starts[i], bandTop + 28, animate && full()));
        put(joinKey, ['Join 500 and 110', 'Add the remaining 15', 'All subtotals joined'][join]);
        put(undo, ['Undo last join', 'Separate 500 and 110', 'Separate the last 15'][join]);
        const focused = document.activeElement;
        joinKey.disabled = !full() || join === 2;
        undo.disabled = join === 0;
        keepFocus([joinKey, undo, moveKeys[0].key], focused);
      }
      const next = check ? full() ? ['Join the hundreds and tens subtotals first.', 'Now add the ones subtotal.', 'The exact total is 625 envelopes.'][join]
        : 'Collect all six groups to join the subtotals.' : full() ? '11 tens and 14 ones are counts, not digits. The next panel packs them.' : 'Each group keeps its original truck and place.';
      const equation = check && full() ? ['500 + 110 + 15 = 625 envelopes', '500 + 110 = 610 envelopes; 15 still to add', '610 + 15 = 625 envelopes'][join] : `${expanded(counts)} = ${value(counts)} ${measure}`;
      readout(context, `${details}. ${next}`, equation, announce);
      motion.sync();
    }
    render();
    return () => { motion.cancel(); placed = 0; join = 0; render(false, true); };
  }

  function writtenDigit(context) {
    const view = diagram(context.scene, 'place-written-digit', 199);
    const {art} = view;
    const x = i => 30 + i * 52;
    const headings = ['100,000', '10,000', '1,000', '100', '10', '1'];
    label(art, 160, 19, 'Value of one in each place', 17);
    const origins = [];
    const slots = headings.map((weight, i) => {
      label(art, x(i), 42, weight, 12);
      origins.push(well(art, x(i) - 25, 68, 50, 41, `original ${weight}`).box);
      return well(art, x(i) - 25, 147, 50, 48, `written ${weight}`);
    });
    label(art, 160, 63, 'Original row', 17);
    label(art, 160, 140, 'Move only the 8 in this row', 17);
    const live = [6, 0, 3, 0, 0, 8].map((d, i) => {
      label(art, x(i), 96, d, 24, {'data-original-digit': i});
      return label(art, x(i), 180, i === 5 ? 0 : d, 24, {'data-digit-slot': i});
    });
    const eight = svg(art, 'g', {'data-movable-digit': 8});
    rect(eight, -40, -51, 70, 70, {fill: 'transparent'});
    label(eight, 0, 0, '8', 24, {fill: action});
    let tens = false;
    const from = () => tens ? 4 : 5;
    const motion = movement(context, art, () => tens);
    const change = start => { tens = !tens; render(true, true, start); };
    direct(view, context, motion, eight, () => ({target: slots[tens ? 5 : 4],
      hint: `Slide the 8 to the empty ${tens ? 'ones' : 'tens'} place.`,
      result: tens ? 'The 8 will count eight ones.' : 'The 8 will count eight tens.',
    }), change, () => { motion.move(eight, x(from()), 180, false); mark(slots[4].box, tens); motion.sync(); });
    const key = control(context.actions, 'Move 8 to tens', () => { interrupt(view.frame); change(); });
    function render(animate = false, announce = false, start) {
      motion.move(eight, x(from()), 180, animate, start);
      put(key, tens ? 'Move 8 back to ones' : 'Move 8 to tens');
      live.slice(4).forEach((digit, i) => digit.setAttribute('visibility', from() === i + 4 ? 'hidden' : 'visible'));
      mark(origins[4], tens);
      mark(slots[4].box, tens);
      readout(context, tens ? 'The first four places still match. Tens is the first difference: 0 tens versus 8 tens. The 8 is worth ten times as much. The number grew by 72; no units were traded.'
        : 'Both rows show 603,008. The 8 counts eight ones; the tens place is empty.', tens ? '603,008 < 603,080; 600,000 + 3,000 + 80 = 603,080; 80 − 8 = 72'
        : '600,000 + 3,000 + 8 = 603,008', announce);
      motion.sync();
    }
    render();
    return () => { motion.cancel(); tens = false; render(false, true); };
  }

  const configs = {
    teens: {total: [1, 9], initial: [1, 1], floor: [1, 0], reserve: 'Reserve'},
    exact: {total: [4, 2], initial: [4, 2], floor: [4, 0], reserve: 'Reserve'},
    bundles: {total: [9, 0], initial: [9, 0], floor: [6, 0], reserve: 'Removed well', bundleMode: true},
    rebuild: {total: [4, 6, 6], floor: [0, 0, 0], reserve: 'Stock', targets: [
      {counts: [4, 0, 6], number: 406, name: 'four hundred six'},
      {counts: [4, 6, 0], number: 460, name: 'four hundred sixty'},
    ]},
  };
  return {
    'add-and-remove-place-units-one-ten': {title: 'Keep one ten tied', instruction: 'Which numbers can you make without opening the tied ten? Add or remove one loose stick at a time.', setup: context => stock(context, configs.teens)},
    'add-and-remove-place-units-empty-ones': {title: 'Empty the ones place', instruction: 'What number is left when there are no loose ones? Move the loose sticks and leave the four tens tied.', setup: context => stock(context, configs.exact)},
    'add-and-remove-place-units-remove-bundles': {title: 'Take away whole bundles', instruction: 'How much does taking away a tied bundle change the number? Take away up to three bundles, then choose which to return.', setup: context => stock(context, configs.bundles)},
    'rebuild-place-label': {title: 'Build 406 and 460', instruction: 'Which place is empty in each number? Choose a blueprint and build it with flats, rods and singles. Switching blueprints clears the tray.', setup: context => stock(context, configs.rebuild)},
    'compare-by-place': {title: 'Compare two trays by place', instruction: 'Which place decides which tray holds more? Choose two trays and check from hundreds to ones until a place differs.', setup: compare},
    'collect-place-partial-sums-combine-loads': {title: 'Collect like packs from two trucks', instruction: 'How many hundreds, tens and ones do both trucks carry? Move each group itself, or use its named action. Keep it in the same place column.', setup: context => collect(context, false)},
    'collect-place-partial-sums-check-by-place': {title: 'Check the original deliveries by place', instruction: 'What is the exact total of 368 and 257? Collect matching places in the combined tray, then join their subtotals. Move the groups themselves or use the named actions.', setup: context => collect(context, true)},
    'move-written-digit': {title: 'Slide a written 8', instruction: 'How much is the 8 worth after it moves to tens? Slide the 8 itself or use the named action. Watch where the zero goes.', setup: writtenDigit},
  };
}
