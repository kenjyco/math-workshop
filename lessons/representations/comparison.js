const ink = 'var(--ink)', soft = 'var(--soft)', paper = 'var(--surface)', accent = 'var(--action)';
const indices = n => Array.from({length: n}, (_, i) => i);
const letters = 'ABCDE';
const box = (x, y, width, height) => ({x, y, width, height});

function board(ui, parts, height) {
  const {scene, actions, current, equation, status} = parts;
  const {frame, art} = ui.diagram(scene, 'comparison-diagram', height);
  const drawing = ui.svg(art, 'g', {'data-view': 'committed'});
  const rect = (g, r, attrs = {}) => ui.svg(g, 'rect', {...r, rx: 3, fill: paper, stroke: ink, ...attrs});
  const edge = (g, d, attrs = {}) => ui.svg(g, 'path', {d, fill: 'none', stroke: ink, 'stroke-width': 1.5, ...attrs});
  const dot = (g, cx, cy, r, attrs = {}) => ui.svg(g, 'circle', {cx, cy, r, fill: soft, stroke: ink, ...attrs});
  const group = (g, x, y, attrs = {}) => ui.svg(g, 'g', {transform: `translate(${x} ${y})`, ...attrs});
  function text(g, x, y, label, attrs = {}) {
    const node = ui.svgLabel(g, x, y, label);
    // svgLabel has a course CSS font-size; set local overrides only where needed.
    for (const [name, value] of Object.entries(attrs)) node.style.setProperty(name, value);
    return node;
  }
  const slot = (g, r) => rect(g, r, {fill: 'none', stroke: accent, 'stroke-width': 1.6, 'stroke-dasharray': '4 3'});
  function announce(message) {
    current.textContent += ` ${message}`;
    status.textContent = message;
    resetAvailable(true);
  }
  function say(description, maths) {
    current.textContent = description;
    equation.textContent = maths;
  }
  function changed(prefix = '') {
    status.textContent = `${prefix}${current.textContent} ${equation.textContent}`;
  }
  function control(label, act) {
    const b = ui.button(actions, 'comparison-action', label);
    b.addEventListener('click', () => { ui.interrupt(frame); act(); });
    return b;
  }
  function choose(label, choices, act) {
    const wrap = ui.element(actions, 'label', '', `${label} `);
    const select = ui.element(wrap, 'select');
    select.style.minHeight = '48px';
    choices.forEach((name, i) => { ui.element(select, 'option', '', name).value = i; });
    select.addEventListener('change', () => { ui.interrupt(frame); act(Number(select.value)); });
    return select;
  }
  const motions = new Set();
  let dirty = false;
  function resetAvailable(value) {
    dirty = value;
    parts.setResetAvailable?.(dirty || motions.size > 0);
  }
  function redraw(draw, animate) {
    const scale = art.getBoundingClientRect().width / 320;
    const figures = () => [...drawing.querySelectorAll('[data-motion]')];
    const before = animate && scale && !matchMedia('(prefers-reduced-motion: reduce)').matches ?
      new Map(figures().map(node => [node.dataset.motion, node.getBoundingClientRect()])) : null;
    motions.forEach(a => a.cancel()); motions.clear();
    drawing.replaceChildren(); draw(drawing);
    if (before) for (const node of figures()) {
      const from = before.get(node.dataset.motion) || before.get(node.dataset.motionFrom);
      if (!from) continue;
      const to = node.getBoundingClientRect(), x = (from.x + from.width / 2 - to.x - to.width / 2) / scale,
        y = (from.y + from.height / 2 - to.y - to.height / 2) / scale;
      if (Math.hypot(x, y) < 1) continue;
      const a = node.animate([{translate: `${x}px ${y}px`}, {translate: '0px 0px'}], {duration: 380, easing: 'ease-in-out'});
      motions.add(a);
      a.onfinish = () => { motions.delete(a); resetAvailable(dirty); };
    }
  }
  return {rect, edge, dot, group, text, slot, say, changed, announce, control, choose, redraw, resetAvailable};
}

function stamps(ui, parts) {
  const v = board(ui, parts, 416);
  const rows = indices(3);
  const y = i => 39 + i * 58;
  const sheet = i => box(139, y(i), 89, 27);
  const envelope = i => box(139, 244 + i * 59, 89, 37);
  const stampSize = 19;
  let filled = new Set();
  function stamp(g, id, x, top, batch = false) {
    const r = box(x, top, stampSize, 21);
    const piece = v.group(g, 0, 0, batch ? {'data-motion': `stamp-${id}`} : {});
    v.rect(piece, r, {fill: batch ? soft : paper, 'data-stamp': id});
    v.text(piece, x + stampSize / 2, top + 16, id, {'font-size': '13px'});
  }
  function batch(g, i, inEnvelope) {
    const r = inEnvelope ? envelope(i) : sheet(i);
    indices(4).forEach(j => stamp(g, 10 * i + 7 + j, r.x + 4 + 21 * j, r.y + (inEnvelope ? 5 : 3), true));
  }
  const buttons = rows.map(i => v.control('', () => toggle(i)));
  function toggle(i) {
    if (filled.has(i)) filled.delete(i); else filled.add(i);
    render(true);
    v.changed();
  }
  function render(animate = false) {
    const used = 4 * filled.size;
    v.redraw(g => {
      v.rect(g, box(7, 8, 231, 183), {fill: 'none'});
      v.text(g, 122, 29, `Sheet: ${30 - used} left`);
      v.text(g, 122, 227, `Envelopes: ${used} used`);
      rows.forEach(i => {
        const sent = filled.has(i);
        const row = v.group(g, 0, 0, {'data-row': letters[i]});
        v.text(row, 17, y(i) + 19, letters[i]);
        indices(6).forEach(j => stamp(row, 10 * i + j + 1, 25 + 19 * j, y(i) + 3));
        v.rect(row, sheet(i), {fill: 'none', 'stroke-width': 1.5});
        if (sent) {
          v.slot(row, sheet(i));
          indices(4).forEach(j => v.rect(row, box(143 + 21 * j, y(i) + 3, stampSize, 21),
            {fill: 'none', 'stroke-dasharray': '2 2', 'data-stamp-place': 10 * i + 7 + j}));
        } else batch(row, i, false);
        const env = v.group(g, 0, 0, {'data-envelope': letters[i]});
        const pocket = envelope(i);
        v.text(env, 79, pocket.y + 25, `Envelope ${letters[i]}`);
        v.rect(env, pocket, {fill: sent ? soft : paper});
        v.edge(env, `M ${pocket.x + 2} ${pocket.y + 3} l 42 24 l 43 -24`, {'stroke-width': 1});
        if (sent) batch(env, i, true); else v.slot(env, pocket);
        buttons[i].textContent = sent ? `Return ${letters[i]}'s four stamps` : `Send four to envelope ${letters[i]}`;
      });
    }, animate);
    v.resetAvailable(filled.size > 0);
    const names = rows.filter(i => filled.has(i)).map(i => letters[i]).join(', ');
    v.say(`${names ? `Envelopes filled: ${names}. ` : 'All envelopes are empty. '}${used} stamps used; ${30 - used} stamps left on the sheet.`,
      `${filled.size} × 4 = ${used} used. R = 30 − ${used} = ${30 - used} left. ${30 - used} + ${used} = 30.`);
  }
  render();
  return () => { filled = new Set(); render(); v.changed('Reset. '); };
}

function seeds(ui, parts) {
  const v = board(ui, parts, 333);
  const template = box(10, 7, 143, 122);
  const beds = indices(4).map(i => box(8 + 155 * (i % 2), 139 + 94 * Math.floor(i / 2), 147, 90));
  let filled = new Set(), tens = false;
  function seedSet(g, r, id) {
    const shapes = v.group(g, r.x + 12, r.y + 40, {'data-seeds': id, 'data-motion': `seeds-${id}`,
      ...(id !== 'template' ? {'data-motion-from': 'seeds-template'} : {})});
    if (tens) {
      v.rect(shapes, box(-7, -11, 98, 43), {fill: 'none', 'stroke-width': 1.6});
      v.dot(shapes, 109, 0, 10, {fill: 'none', 'stroke-width': 1.6});
    } else {
      v.rect(shapes, box(-8, -11, 73, 43), {fill: 'none', 'stroke-dasharray': '3 2'});
      v.rect(shapes, box(70, -11, 50, 43), {fill: 'none', 'stroke-dasharray': '3 2'});
    }
    indices(8).forEach(j => v.dot(shapes, 19 * (j % 4), 20 * Math.floor(j / 4), 5.4, {'data-pea': j + 1}));
    [[80, 0], [80, 20], [109, 0]].forEach(([x, y], i) =>
      v.rect(shapes, box(x - 5, y - 5, 10, 10), {fill: paper, rx: 1, 'data-bean': i + 1}));
  }
  const buttons = beds.map((r, i) => v.control('', () => toggle(i)));
  const layout = ui.element(parts.scene, 'div', 'representation-actions');
  layout.setAttribute('role', 'group'); layout.setAttribute('aria-label', 'Read one bed');
  parts.scene.prepend(layout);
  const modes = ['8 peas + 3 beans', '10 seeds + 1 seed'].map((name, i) => {
    const mode = ui.button(layout, 'comparison-action', name);
    mode.addEventListener('click', () => { if (tens !== Boolean(i)) { tens = Boolean(i); render(); v.changed(); } });
    return mode;
  });
  function toggle(i) {
    if (filled.has(i)) filled.delete(i); else filled.add(i);
    render(true);
    v.changed();
  }
  function render(animate = false) {
    const b = filled.size;
    v.redraw(g => {
      v.rect(g, template, {fill: paper});
      v.text(g, 81, 26, 'One-bed template');
      seedSet(g, template, 'template');
      v.text(g, 81, 112, 'Not counted');
      v.text(g, 235, 45, 'Round peas');
      v.text(g, 235, 72, 'Square beans');
      v.text(g, 235, 107, 'Copy both kinds');
      beds.forEach((r, i) => {
        const hasSeeds = filled.has(i);
        if (hasSeeds) v.rect(g, r, {fill: paper}); else v.slot(g, r);
        v.text(g, r.x + r.width / 2, r.y + 21, `Bed ${i + 1}${hasSeeds ? '' : ' · empty'}`);
        buttons[i].textContent = hasSeeds ? `Empty bed ${i + 1}` : `Plant bed ${i + 1}`;
      });
      beds.forEach((r, i) => { if (filled.has(i)) seedSet(g, r, i + 1); });
    }, animate);
    v.resetAvailable(b > 0 || tens);
    modes.forEach((mode, i) => mode.setAttribute('aria-pressed', String(tens === Boolean(i))));
    const names = beds.flatMap((_, i) => filled.has(i) ? [i + 1] : []).join(', ');
    v.say(`${b ? `Beds planted: ${names}. ` : 'No beds planted. '}Each planted bed has eight round peas and three square beans. ${tens ? `Ten are boxed and one bean is ringed in each planted bed: ${b} extra in all.` : 'The template is not part of the total.'}`,
      tens ? `${b} × (10 + 1) = ${10 * b} + ${b} = ${11 * b} seeds; about ${10 * b}.` : `${b} × (8 + 3) = ${b} × 11 = ${11 * b} seeds.`);
  }
  render();
  return () => { filled = new Set(); tens = false; render(); v.changed('Reset. '); };
}

// Bead intervals have the same width in both G43 bead activities.
const beadUnit = 20, barX = 28, beadHeight = 24;
function beads(v, g, x, y, count, attrs = {}) {
  v.rect(g, box(x, y, count * beadUnit, beadHeight), {fill: paper, 'stroke-width': 1.7, ...attrs});
  indices(count).forEach(i => {
    if (i) v.edge(g, `M ${x + beadUnit * i} ${y + 2} v ${beadHeight - 4}`, {'stroke-width': .65});
    v.dot(g, x + beadUnit * (i + .5), y + beadHeight / 2, 4.6, {'data-bead': i + 1});
  });
}

function copiesAndSingles(ui, parts) {
  const v = board(ui, parts, 313);
  const reference = 4, max = 3, span = reference * beadUnit;
  const yRef = 31, yCopy = 101, yMore = 170;
  let k = 0, covered = false;
  const nextCopy = () => box(barX + k * span, yCopy - 4, span, beadHeight + 8);
  const nextSingle = () => box(barX + (reference + k) * beadUnit, yMore - 4, beadUnit, beadHeight + 8);
  function cover(g, y) {
    const r = box(barX, y, span, beadHeight);
    v.rect(g, r, {fill: paper, 'fill-opacity': .92, 'stroke-width': 2, 'data-cover': 'reference'});
    v.text(g, barX + span / 2, y + 17, 'Match 4');
  }
  const addButton = v.control('Add one copy and one single', add);
  const undo = v.control('Undo the last copy and single', () => {
    k--; covered = false; render(true); v.changed();
  });
  const coverButton = v.control('', toggleCover);
  function add() {
    k++; render(true); v.changed();
  }
  function toggleCover() {
    covered = !covered; render(); v.changed();
  }
  function render(animate = false) {
    const copies = k === 1 ? 'copy' : 'copies';
    const singles = k === 1 ? 'single' : 'singles';
    v.redraw(g => {
      v.edge(g, `M ${barX} 26 V 202`, {'stroke-dasharray': '3 3'});
      v.text(g, 132, 21, 'Inez · reference of 4');
      beads(v, g, barX, yRef, reference);
      v.text(g, 133, 88, `${k} ${copies} of 4 · ${reference * k} beads`);
      indices(k).forEach(i => beads(v, v.group(g, 0, 0, {'data-motion': `copy-${i}`}), barX + i * span, yCopy, reference, {'data-copy': i + 1}));
      v.text(g, 132, 157, `4 plus ${k} ${singles} · ${reference + k} beads`);
      beads(v, g, barX, yMore, reference);
      indices(k).forEach(i => beads(v, v.group(g, 0, 0, {'data-motion': `single-${i}`}), barX + span + i * beadUnit, yMore, 1, {'data-single': i + 1}));
      if (k < max) {
        v.slot(g, nextCopy()); v.slot(g, nextSingle());
        v.text(g, 115, 228, 'One copy + one single');
        beads(v, v.group(g, 0, 0, {'data-motion': `copy-${k}`}), 57, 247, reference);
        beads(v, v.group(g, 0, 0, {'data-motion': `single-${k}`}), 158, 247, 1);
      } else {
        if (covered) { cover(g, yCopy); cover(g, yMore); }
        else [yCopy, yMore].forEach(y => v.slot(g, box(barX, y - 4, span, beadHeight + 8)));
        v.text(g, 119, 246, covered ? 'Two copies vs. three singles' : 'Match the first four');
        if (covered) v.text(g, 119, 275, '8 extra vs. 3 extra');
        else cover(g, 260);
      }
    }, animate);
    const focused = document.activeElement;
    addButton.disabled = k === max;
    undo.disabled = k === 0;
    coverButton.disabled = k !== max;
    if (focused === addButton && addButton.disabled) coverButton.focus({preventScroll: true});
    if (focused === undo && undo.disabled) addButton.focus({preventScroll: true});
    v.resetAvailable(k > 0);
    coverButton.textContent = covered ? 'Uncover the matching four beads' : 'Cover the matching four beads';
    v.say(`Inez has four beads. The copies bar has ${k} whole ${copies}. The more bar has four beads and ${k} added ${singles}.${covered ? ' The covers leave two whole copies (eight beads) above and three singles below.' : ''}`,
      `${k} × 4 = ${4 * k}; 4 + ${k} = ${4 + k}.${covered ? ' 12 − 4 = 8; 7 − 4 = 3.' : ''}`);
  }
  render();
  return () => { k = 0; covered = false; render(); v.changed('Reset. '); };
}

function brace(v, g, x, y, sections, width, attrs = {}) {
  v.edge(g, `M ${x} ${y} h ${sections * width} ${indices(sections + 1).map(i => `M ${x + i * width} ${y - 9} v 16`).join(' ')}`,
    {'stroke-width': 2.4, ...attrs});
}

function recoverReference(ui, parts) {
  const v = board(ui, parts, 252);
  const spans = 3, total = 12, one = total / spans, span = one * beadUnit;
  const bar = box(barX, 43, total * beadUnit, beadHeight);
  const guide = box(barX, 143, span, beadHeight);
  let braced = false, copied = false;
  const forward = v.control('', advance);
  const reverse = v.control('', () => {
    if (copied) copied = false;
    else if (braced) braced = false;
    else return v.announce('The brace has not been fitted yet.');
    render(true); v.changed();
  });
  function advance() {
    if (!braced) braced = true;
    else if (!copied) copied = true;
    render(true); v.changed();
  }
  function render(animate = false) {
    v.redraw(g => {
      v.text(g, 148, 25, 'Sol · 12 beads');
      beads(v, g, bar.x, bar.y, total, {'data-bar': 'total'});
      if (braced) {
        brace(v, g, bar.x, 82, spans, span, {'data-brace': 'aligned', 'data-motion': 'brace'});
        v.rect(g, box(bar.x, bar.y, span, beadHeight), {'data-motion': 'first-span', fill: soft, 'fill-opacity': .3, stroke: accent, 'stroke-width': 2});
        [1, 2].forEach(i => v.edge(g, `M ${bar.x + i * span} ${bar.y} v 35`, {'stroke-width': 2.4}));
        v.edge(g, `M ${barX + span / 2} 91 v 31`, {'stroke-dasharray': '4 3'});
      } else {
        v.slot(g, box(bar.x, 73, bar.width, 24));
        v.text(g, 148, 228, 'Three equal spans');
        brace(v, g, barX, 242, spans, span, {'data-brace': 'loose', 'data-motion': 'brace'});
      }
      v.text(g, 135, 133, 'Inez · beads per copy');
      if (copied) beads(v, v.group(g, 0, 0, {'data-motion': 'copy', 'data-motion-from': 'first-span'}), guide.x, guide.y, one, {'data-bar': 'reference'});
      else {
        v.slot(g, guide);
        v.text(g, guide.x + span / 2, 161, '?');
      }
    }, animate);
    const focused = document.activeElement;
    forward.disabled = copied;
    reverse.disabled = !braced;
    if (focused === forward && copied) reverse.focus({preventScroll: true});
    if (focused === reverse && !braced) forward.focus({preventScroll: true});
    v.resetAvailable(braced);
    forward.textContent = copied ? 'Reference found' : braced ? 'Copy the first span to Inez’s guide' : 'Fit three equal spans over Sol’s beads';
    reverse.textContent = copied ? 'Remove the reference copy' : 'Release the brace';
    v.say(copied ? 'The copied span on Inez’s guide has four beads. Three spans of that size fill Sol’s bar.' : braced ?
      'The brace divides Sol’s twelve beads into three equal spans. Copy the first span to Inez’s guide to read its size.' :
      'Sol’s twelve beads are fixed. Fit three equal spans over them to find the beads per copy.',
    copied ? '12 ÷ 3 = 4 beads per copy; 3 × 4 = 4 + 4 + 4 = 12 beads.' : '3 × □ = 12 beads.');
  }
  render();
  return () => { braced = false; copied = false; render(); v.changed('Reset. '); };
}

function matchAndDivide(ui, parts) {
  const v = board(ui, parts, 355);
  const x = 23, w = 54, copies = 5, difference = 36, perCopy = difference / (copies - 1);
  const base = i => x + i * w;
  const largeY = 124, guideY = 283;
  const first = box(x, 40, w, 51);
  const guide = box(x, guideY, w, 51);
  let step = 0;
  function buttonsIn(g, left, top, kind) {
    const row = v.group(g, left, top, {'data-buttons': kind});
    indices(perCopy).forEach(i => v.dot(row, 12 + 15 * (i % 3), 10 + 13 * Math.floor(i / 3), 3.8, {'data-button': i + 1,
      'data-motion': `${kind}-${i}`, ...(kind === 'large-1' || kind === 'small' ? {'data-motion-from': `large-2-${i}`} : {})}));
  }
  function smallBar(g, r, measured = false) {
    const bar = v.group(g, 0, 0, measured ? {} : {'data-motion': 'small-bar'});
    v.rect(bar, r, {fill: soft, 'stroke-width': 2, 'data-small-bar': measured ? 'solved' : step === 4 ? 'matched' : 'unknown'});
    if (measured) buttonsIn(bar, r.x, r.y + 3, 'small');
    else v.text(bar, r.x + w / 2, r.y + 31, step === 4 ? perCopy : '?');
  }
  function differenceBrace(g, left, y) {
    const mark = v.group(g, 0, 0, {'data-motion': 'extra-bracket'});
    brace(v, mark, left, y, 1, (copies - 1) * w, {'data-extra-bracket': '36'});
    v.text(mark, left + 2 * w, y + 26, '36 extra buttons');
  }

  const forwardLabels = ['Match the small box to the first copy', 'Bracket the four unmatched groups', 'Split 36 buttons among four equal groups', 'Copy one share to the small-box guide', 'Both clues checked'];
  const undoLabels = ['Undo match', 'Undo match', 'Remove the 36-button bracket', 'Undo the equal split', 'Return the nine-button share'];
  const forward = v.control('', forwardMove);
  const undo = v.control('', () => {
    step--; render(true); v.changed();
  });
  function forwardMove() {
    step++; render(true); v.changed();
  }
  function render(animate = false) {
    v.redraw(g => {
      v.text(g, 108, 23, 'Match the small box');
      if (step === 0) {
        v.slot(g, first);
        smallBar(g, box(169, 40, w, 51));
      } else {
        smallBar(g, first);
        v.edge(g, `M ${x} 91 v 33 m ${w} 0 v -33`, {'stroke-dasharray': '3 3'});
      }
      v.text(g, 203, 111, 'Large box · five equal groups');
      indices(copies).forEach(i => {
        v.rect(g, box(base(i), largeY, w, 47), {fill: step && !i ? soft : paper, 'stroke-width': 2, 'data-copy': i + 1});
        if (step >= 3) buttonsIn(g, base(i), largeY + 2, `large-${i + 1}`);
        else v.text(g, base(i) + w / 2, largeY + 31, '?');
      });
      if (step >= 2) differenceBrace(g, base(1), 184);
      else if (step === 1) {
        v.slot(g, box(base(1), 173, 4 * w, 39));
        differenceBrace(g, 36, 230);
      } else v.text(g, 156, 201, '36 more · not yet matched');
      if (step === 2) {
        indices(36).forEach(i => v.dot(g, 88 + 15 * (i % 12), 223 + 12 * Math.floor(i / 12), 3.8,
          {'data-motion': `large-${2 + i % 4}-${Math.floor(i / 4)}`}));
      }
      if (step >= 3) v.text(g, 153, 242, '9 buttons in every equal group');
      v.text(g, 109, 274, 'Small-box count guide');
      if (step === 4) smallBar(g, guide, true); else v.slot(g, guide);
    }, animate);
    const focused = document.activeElement;
    forward.disabled = step === 4;
    undo.disabled = step === 0;
    if (focused === forward && forward.disabled) undo.focus({preventScroll: true});
    if (focused === undo && undo.disabled) forward.focus({preventScroll: true});
    v.resetAvailable(step > 0);
    forward.textContent = forwardLabels[step];
    undo.textContent = undoLabels[step];
    v.say([
      'The small box is one group. The large box has five groups of that same unknown size. Match the small box to the first group.',
      'The first group matches the small box; four groups are left uncovered. Put the 36-button bracket over only those four.',
      'The bracket puts 36 buttons across the four uncovered groups. Split them equally.',
      'The four extra groups have nine buttons each. The matched first group is the same size. Copy one share to the small-box guide.',
      'Nine buttons are in the small box. Five groups of nine make 45 buttons in the large box. The same pair satisfies both clues.',
    ][step], [
      'Large = 5 × small; large = small + 36.',
      '5 equal groups − 1 equal group = 4 extra groups.',
      '4 × □ = 36 buttons.',
      '36 ÷ 4 = 9 buttons per group; 5 × 9 = 45 buttons.',
      '5 × 9 = 45 buttons; 45 − 9 = 36 buttons.',
    ][step]);
  }
  render();
  return () => { step = 0; render(); v.changed('Reset. '); };
}

function shipment(ui, parts) {
  const v = board(ui, parts, 421);
  const perPack = 6, perCarton = 4, maximum = 5;
  let packs = 0, cartons = 0, separated = false, unpacked = false, inspect = false, selected = 4;
  const position = i => box((separated ? 10 : 20) + (separated ? 106 : 96) * (i % 3),
    40 + (separated ? 107 : 96) * Math.floor(i / 3), 88, 86);
  const pocket = (r, i) => box(r.x + 7 + (i % 2) * 38, r.y + 23 + Math.floor(i / 2) * 28, 35, 25);
  const cartonClips = perPack * perCarton;
  function drawPack(g, r, carton, p, scope) {
    const key = `${carton}${p + 1}`;
    const pack = v.group(g, r.x, r.y, {'data-pack': key, 'data-scope': scope,
      ...(scope === 'inset' ? {'data-motion': `inset-${key}`} :
        carton === 'A' && cartons <= 1 ? {'data-motion': `pack-${key}`} : {})});
    v.rect(pack, box(0, 0, r.width, r.height), {fill: soft});
    indices(perPack).forEach(i => v.dot(pack, r.width * ((i % 3) + 1) / 4,
      r.height * (Math.floor(i / 3) + 1) / 3, r.height * .102, {'data-clip': `${carton}${p + 1}-${i + 1}`}));
  }
  function drawCarton(g, r, i, count, scope, targetPack = -1) {
    const name = letters[i];
    const tray = v.group(g, 0, 0, {'data-carton': name, 'data-scope': scope, ...(i ? {'data-motion': `carton-${name}`} : {})});
    v.rect(tray, r, {fill: paper, 'stroke-width': 2});
    v.text(tray, r.x + r.width / 2, r.y + 18, `Carton ${name}`);
    indices(perCarton).forEach(j => {
      const slot = pocket(r, j);
      if (j < count) drawPack(tray, slot, name, j, scope);
      else if (j === targetPack) v.slot(tray, slot);
      else v.rect(tray, slot, {fill: 'none', stroke: 'var(--boundary)'});
    });
  }
  const dock = v.control('', add);
  const undo = v.control('', () => {
    if (separated) return v.announce('Regroup the separated cartons before returning a unit.');
    if (cartons > 1) cartons--;
    else if (packs) { packs--; cartons = 0; }
    else return v.announce('No packs have been docked yet.');
    inspect = false; render(true); v.changed();
  });
  const split = v.control('', () => {
    if (cartons !== maximum) return v.announce('Dock all five cartons before splitting the shipment.');
    if (unpacked) return v.announce('Put the four packs back into their carton before regrouping the shipment.');
    separated = !separated;
    render(true); v.changed();
  });
  const picked = v.choose('Carton to inspect:', indices(maximum).map(i => letters[i]), i => {
    if (unpacked) {
      picked.value = selected;
      return v.announce('Put the four packs back before choosing another carton.');
    }
    selected = i;
    if (selected >= cartons) inspect = false;
    render(); v.changed();
  });
  const enlarge = v.control('', () => {
    if (selected >= cartons) return v.announce(`Dock carton ${letters[selected]} before opening its enlarged view.`);
    if (unpacked) return v.announce('Put the packs back into this carton before closing its enlarged view.');
    inspect = !inspect; render(); v.changed();
  });
  const unpack = v.control('', () => {
    if (!separated) return v.announce('Split the shipment into its five cartons first.');
    unpacked = !unpacked;
    inspect = true;
    render(true); v.changed();
  });
  function add() {
    if (packs < perCarton) {
      packs++;
      if (packs === perCarton) cartons = 1;
    } else if (cartons < maximum) cartons++;
    else return v.announce('The shipment already has all five cartons.');
    // Keep the next unit visible while the shipment is being built.
    inspect = false;
    render(true); v.changed();
  }
  function viewCarton(g) {
    const name = letters[selected];
    v.text(g, 160, 266, `Same carton ${name} · not another carton`);
    if (!unpacked) v.rect(g, box(46, 275, 228, 139), {fill: paper, 'stroke-width': 2, 'data-inset': name});
    indices(perCarton).forEach(i => {
      const r = box((unpacked ? 23 : 58) + (i % 2) * (unpacked ? 169 : 113),
        (unpacked ? 278 : 282) + Math.floor(i / 2) * (unpacked ? 73 : 65), 102, 53);
      drawPack(g, r, name, i, 'inset');
      v.text(g, r.x + r.width / 2, r.y + 64, `${name}${i + 1} · six clips`, {'font-size': '13px'});
    });
  }
  function render(animate = false) {
    v.redraw(g => {
      v.text(g, 160, 24, cartons === maximum && !separated ? 'One shipment · five cartons' : 'Packing area · five carton places');
      if (cartons === maximum && !separated) v.rect(g, box(13, 32, 294, 196), {fill: 'none', 'stroke-width': 2.5, 'data-shipment': 'grouped'});
      indices(maximum).forEach(i => {
        const r = position(i);
        if (i < cartons || i === 0) drawCarton(g, r, i, i === 0 ? packs : perCarton, 'shipment', i === 0 && packs < perCarton ? packs : -1);
        else {
          v.slot(g, r);
          v.text(g, r.x + r.width / 2, r.y + 47, `Carton ${letters[i]}`);
        }
        if (inspect && i === selected) v.rect(g, box(r.x - 3, r.y - 3, r.width + 6, r.height + 6),
          {fill: 'none', stroke: accent, 'stroke-width': 2, 'stroke-dasharray': '3 3'});
      });
      if (inspect) viewCarton(g);
      else if (packs < perCarton) {
        v.text(g, 113, 276, 'One pack · six clips');
        drawPack(g, box(62, 288, 102, 56), 'A', packs, 'supply');
      } else if (cartons < maximum) {
        v.text(g, 115, 264, 'Next carton to dock');
        drawCarton(g, box(71, 272, 88, 86), cartons, perCarton, 'supply');
      } else v.text(g, 160, 299, 'Choose a carton to see its four packs.');
    }, animate);
    const focused = document.activeElement;
    dock.disabled = cartons === maximum;
    undo.disabled = !packs || separated;
    split.disabled = cartons !== maximum || unpacked;
    picked.disabled = unpacked;
    enlarge.disabled = selected >= cartons || unpacked;
    unpack.disabled = !separated;
    if (focused === dock && dock.disabled) split.focus({preventScroll: true});
    if (focused === undo && undo.disabled) dock.focus({preventScroll: true});
    v.resetAvailable(packs > 0 || selected !== 4);
    dock.textContent = packs < perCarton ? `Dock six-clip pack A${packs + 1}` : cartons < maximum ? `Dock carton ${letters[cartons]}` : 'Dock another carton';
    undo.textContent = cartons > 1 ? `Return carton ${letters[cartons - 1]}` : 'Return the last pack';
    split.textContent = separated ? 'Regroup the five cartons into one shipment' : 'Split the shipment into five cartons';
    picked.value = selected;
    enlarge.textContent = inspect ? `Close the enlarged view of carton ${letters[selected]}` : `Enlarge carton ${letters[selected]}`;
    unpack.textContent = unpacked ? `Return four packs to carton ${letters[selected]}` : `Separate carton ${letters[selected]} into four packs`;
    const count = cartons * cartonClips;
    const lens = inspect ? ` The enlarged view is the same carton ${letters[selected]}, not another carton.${unpacked ? ' Put its four packs back before choosing another carton or regrouping.' : ''}` :
      selected >= cartons ? ` Carton ${letters[selected]} is not packed yet.` : '';
    v.say(!cartons ? `${packs} of four packs docked in carton A. Each pack has six clips.${lens}` :
      `${cartons} ${cartons === 1 ? 'carton' : 'cartons'} in the packing area, with four six-clip packs per carton.${separated ? ' The five cartons are separated.' : ''}${lens}`,
    !cartons ? `${packs} × 6 = ${packs * perPack} clips docked in carton A.` : separated ?
      `120 ÷ 5 = 24 clips per carton.${unpacked ? ' 24 ÷ 4 = 6 clips per pack.' : ''}` :
      `4 × 6 = 24 clips per carton. ${cartons} × 24 = ${count} clips${cartons === maximum ? ' in the shipment' : ' docked'}.`);
  }
  render();
  return () => {
    packs = cartons = 0; separated = unpacked = inspect = false; selected = 4;
    render(); v.changed('Reset. ');
  };
}

function fixedPrice(ui, parts) {
  const v = board(ui, parts, 492);
  const unit = 10, cost = 9, lowerCost = 6, count = 8, difference = cost - lowerCost, x = 92;
  const rows = indices(count);
  const y = i => 105 + i * 48;
  const rail = i => box(8 + i * 38, 54, 37, 41);
  const stripX = i => rail(i).x + (rail(i).width - difference * unit) / 2;
  const stripY = i => rail(i).y + 23;
  let selected = 0, aligned = new Set(), collected = new Set();
  function dollars(g, left, top, dollars, attrs = {}) {
    v.rect(g, box(left, top, dollars * unit, 14), attrs);
    indices(dollars - 1).forEach(i => v.edge(g, `M ${left + (i + 1) * unit} ${top} v 14`, {'stroke-width': .6}));
  }
  function overhang(g, left, top, attrs = {}) {
    dollars(g, left, top, difference, {fill: soft, ...attrs});
    indices(difference).forEach(i => v.edge(g, `M ${left + 2 + i * unit} ${top + 11} l 6 -8`));
  }
  const picked = v.choose('Pad row:', rows.map(i => String(i + 1)), i => { selected = i; render(); v.changed(); });
  const alignButton = v.control('', align);
  const collectButton = v.control('', collect);
  const undoButton = v.control('', () => {
    if (collected.has(selected)) collected.delete(selected);
    else if (aligned.has(selected)) aligned.delete(selected);
    else return v.announce(`There is nothing to undo in row ${selected + 1}.`);
    render(true); v.changed();
  });
  function align() {
    if (aligned.has(selected)) return v.announce(`Row ${selected + 1} is already aligned.`);
    aligned.add(selected); render(true); v.changed();
  }
  function collect() {
    if (!aligned.has(selected)) return v.announce(`Align both bars in row ${selected + 1} first.`);
    if (collected.has(selected)) return v.announce(`The three dollars from row ${selected + 1} are already counted.`);
    collected.add(selected); render(true); v.changed();
  }
  function render(animate = false) {
    v.redraw(g => {
      v.text(g, 160, 20, 'Eight pads: $72 bill vs. $48 bill');
      v.text(g, 160, 45, `Savings rail · $${difference * collected.size} collected`);
      rows.forEach(i => {
        const hasMatch = aligned.has(i), banked = collected.has(i), active = i === selected;
        const top = y(i);
        const row = v.group(g, 0, 0, {'data-pad-row': i + 1});
        if (active) v.rect(row, box(4, top - 3, 312, 47), {fill: 'none', stroke: accent, 'stroke-width': 2});
        v.text(row, 42, top + 25, `Pad ${i + 1}`);
        v.rect(g, rail(i), {fill: 'none', stroke: accent, 'stroke-dasharray': active && hasMatch && !banked ? '4 2' : '1 3'});
        v.text(g, stripX(i) + 15, rail(i).y + 18, i + 1);
        if (banked) overhang(v.group(g, 0, 0, {'data-motion': `overhang-${i}`}), stripX(i), stripY(i), {'data-savings-row': i + 1});
        dollars(row, x, top + 4, cost, {'data-price': cost});
        dollars(v.group(row, 0, 0, {'data-motion': `six-${i}`}), x + (hasMatch ? 0 : 15), top + 25, lowerCost, {fill: soft, 'data-price': lowerCost});
        v.text(row, 206, top + 16, '$9');
        v.text(row, 206, top + 37, '$6');
        if (hasMatch) {
          v.edge(row, `M ${x} ${top + 2} v 39`, {'stroke-width': 1.7});
          const strip = banked ? row : v.group(row, 0, 0, {'data-motion': `overhang-${i}`});
          overhang(strip, x + lowerCost * unit, top + 4, {'data-overhang': i + 1, 'fill-opacity': banked ? .35 : 1});
          if (banked) v.text(row, 273, top + 26, 'Counted');
        }
      });
    }, animate);
    const focused = document.activeElement;
    picked.value = selected;
    alignButton.disabled = aligned.has(selected);
    collectButton.disabled = !aligned.has(selected) || collected.has(selected);
    undoButton.disabled = !aligned.has(selected);
    if (focused === alignButton && alignButton.disabled) collectButton.focus({preventScroll: true});
    if (focused === collectButton && collectButton.disabled) picked.focus({preventScroll: true});
    if (focused === undoButton && undoButton.disabled) alignButton.focus({preventScroll: true});
    v.resetAvailable(selected !== 0 || aligned.size > 0);
    const row = selected + 1, total = collected.size * difference;
    alignButton.textContent = `Align the price bars in row ${row}`;
    collectButton.textContent = `Collect row ${row}’s $3 overhang`;
    undoButton.textContent = collected.has(selected) ? `Return row ${row}’s overhang` : `Undo alignment in row ${row}`;
    const saved = rows.filter(i => collected.has(i)).map(i => i + 1).join(', ');
    const matched = rows.filter(i => aligned.has(i)).map(i => i + 1).join(', ');
    v.say(`Row ${row} selected. ${matched ? `Aligned rows: ${matched}. ` : 'No rows aligned. '}${saved ? `Rail has the $3 strips from rows ${saved}.` : 'No strips collected.'}${!aligned.has(selected) ? ` Align row ${row} before counting its difference.` : ''}`,
      `$72 and $48 are the bills for eight pads. ${collected.size} × $3 = $${total} collected.${collected.size === count ? ' $72 − $48 = $24 saved.' : ''}`);
  }
  render();
  return () => { selected = 0; aligned = new Set(); collected = new Set(); render(); v.changed('Reset. '); };
}

export function specifications(ui) {
  return {
    'stamp-transfer-to-envelope': {
      title: 'Send four stamps, then count what is left',
      instruction: 'How many of the 30 stamps are left after filling three envelopes? Choose an envelope to send four numbered stamps from its row, or return the same four to the sheet.',
      setup: parts => stamps(ui, parts),
    },
    'seed-bed-repeat-both': {
      title: 'Plant both kinds of seeds in each bed',
      instruction: 'How many seeds do four beds need? Plant or empty any bed. Switch how you group the same seeds to compare an exact count with a nearby ten per bed.',
      setup: parts => seeds(ui, parts),
    },
    'copy-versus-add-reference': {
      title: 'Add a whole copy and add a single bead',
      instruction: 'Inez has four beads. How is three times as many different from three more? Add one whole copy above and one bead below at each step. Then cover one matching four on both bars.',
      setup: parts => copiesAndSingles(ui, parts),
    },
    'equal-copy-reference-recovery': {
      title: 'Fit three equal spans over twelve beads',
      instruction: 'Sol has twelve beads, three times as many as Inez. Fit three equal spans and copy one to Inez’s guide. How many beads are in one span?',
      setup: parts => recoverReference(ui, parts),
    },
    'match-reference-and-divide-excess': {
      title: 'Match one copy and split the 36 extra buttons',
      instruction: 'The large box holds five times as many buttons as the small box and 36 more. Match the small box to one group. Which groups hold the 36 extra buttons?',
      setup: parts => matchAndDivide(ui, parts),
    },
    'shipment-unit-chain': {
      title: 'Pack six clips at a time and build the shipment',
      instruction: 'How many clips are in five cartons? Build carton A with four six-clip packs, then add the other cartons. Split the shipment and open any carton to check the clips per pack.',
      setup: parts => shipment(ui, parts),
    },
    'fixed-count-price-bars': {
      title: 'Line up eight prices and collect the difference',
      instruction: 'How much do you save on the same eight pads? Pick any row, align its $9 and $6 bars and collect the $3 overhang. Follow each strip to its numbered slot without changing either bill.',
      setup: parts => fixedPrice(ui, parts),
    },
  };
}
