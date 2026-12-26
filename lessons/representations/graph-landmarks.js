// Each rule starts from the same four vertices. Keep the reference graph in view.
export function specifications({ element, button, svg, setAttributes }) {
  function change(ctx) {
    const start = [[-2, 0], [0, 2], [1, -1], [2, 0]];
    const values = [2, -2, 0.5, -0.5];
    const names = ['f(x + k)', 'f(x) + k', 'k f(x)', 'f(kx)'];
    const format = v => String(v).replace('-', '−');
    const pair = p => '(' + p.map(format).join(', ') + ')';
    const win = ctx.scene.ownerDocument.defaultView;
    const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
    let rule = 0, k = 2, step = 0, frame = null, position = 0;

    function choices(label, options, choose) {
      const group = element(ctx.scene, 'div', 'representation-actions');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', label);
      return options.map((name, i) => {
        const b = button(group, 'step', name);
        b.addEventListener('click', () => {
          if (b.getAttribute('aria-pressed') === 'true') return;
          choose(i);
          show(0, false);
        });
        return b;
      });
    }
    const rules = choices('Change the rule', names, i => { rule = i; });
    const factors = choices('Choose k', values.map(v => 'k = ' + format(v)), i => { k = values[i]; });

    const g = svg(element(ctx.scene, 'div', 'representation-diagram'), 'svg',
      { viewBox: '0 0 352 410', 'aria-hidden': 'true' });
    const ink = '#223950', teal = '#08656b';
    const x = u => 185 + 34 * u, y = v => 176 - 34 * v;
    const label = (x, y, s) => {
      const t = svg(g, 'text', { x, y });
      t.textContent = s;
      return t;
    };
    label(176, 22, 'Output');
    for (let n = -4; n <= 4; n++) {
      const stroke = n ? '#bbcbd5' : ink;
      svg(g, 'line', { x1: x(n), x2: x(n), y1: y(-4), y2: y(4), stroke });
      svg(g, 'line', { x1: x(-4), x2: x(4), y1: y(n), y2: y(n), stroke });
      label(x(n), 341, format(n));
      label(23, y(n) + 5, format(n));
    }
    label(176, 365, 'Input');
    const path = pts => pts.map(([u, v]) => x(u) + ',' + y(v)).join(' ');
    svg(g, 'polyline', { points: path(start), stroke: ink, 'stroke-width': 2.5,
      'stroke-dasharray': '5 4', fill: 'none' });
    const [px, py] = start[2];
    const trail = svg(g, 'line', { x1: x(px), y1: y(py), stroke: '#944714', 'stroke-width': 3 });
    start.forEach(([u, v], i) => {
      const r = i === 2 ? 9 : 4;
      svg(g, 'rect', { x: x(u) - r, y: y(v) - r, width: 2 * r, height: 2 * r,
        stroke: ink, 'stroke-width': 2, fill: i === 2 ? '#ffe0bc' : 'white' });
    });
    const curve = svg(g, 'polyline', { stroke: teal, 'stroke-width': 3, fill: 'none' });
    const marks = start.map((_, i) => svg(g, 'circle', { r: i === 2 ? 7 : 4,
      stroke: ink, fill: i === 2 ? '#ffe0bc' : teal, 'stroke-width': 1.7 }));
    const caption = label(176, 397, '');
    const steps = element(ctx.scene, 'div', 'representation-actions');
    const back = button(steps, 'step', 'Back one step');
    const next = button(steps, 'step', '');
    back.addEventListener('click', () => show(step - 1, true));
    next.addEventListener('click', () => show(step + 1, true));

    // A reflection is a discrete correspondence across an axis. Never pass a
    // horizontal multiplier through zero, where the inverse rule breaks down.
    const reflect = () => rule >= 2 && k < 0;
    function vertices(at) {
      if (at === 0) return start;
      const t = reflect() ? at - 1 : at / 2;
      const sign = reflect() ? -1 : 1;
      return start.map(([u, v]) => {
        if (rule === 0) return [u - t * k, v];
        if (rule === 1) return [u, v + t * k];
        if (rule === 2) return [u, v * (sign + t * (k - sign))];
        return [u * (sign + t * (1 / k - sign)), v];
      });
    }

    function paint(at) {
      position = at;
      const pts = vertices(at);
      setAttributes(curve, { points: path(pts), visibility: at ? 'visible' : 'hidden' });
      pts.forEach(([u, v], j) => setAttributes(marks[j], {
        cx: x(u), cy: y(v), visibility: at ? 'visible' : 'hidden'
      }));
      setAttributes(trail, { x2: x(pts[2][0]), y2: y(pts[2][1]) });
      caption.textContent = 'P ' + pair(start[2]) + (at === step && at ? ' → P′ ' + pair(pts[2]) : '');
    }

    function move(animate) {
      if (frame !== null) win.cancelAnimationFrame(frame);
      frame = null;
      // Reflect first, then interpolate only the change in magnitude.
      if (reflect() && !position && step === 2) paint(1);
      if (!animate || reduced.matches || position === step || (reflect() && (!position || !step))) {
        paint(step);
        return;
      }
      const from = position;
      let began;
      function tick(now) {
        began ??= now;
        const t = reduced.matches ? 1 : Math.min(1, (now - began) / 460);
        paint(from + (step - from) * t);
        frame = t < 1 ? win.requestAnimationFrame(tick) : null;
      }
      frame = win.requestAnimationFrame(tick);
    }

    function show(target, animate, announce = true) {
      const active = ctx.scene.ownerDocument.activeElement;
      step = target;
      rules.forEach((b, i) => b.setAttribute('aria-pressed', String(i === rule)));
      factors.forEach((b, i) => b.setAttribute('aria-pressed', String(values[i] === k)));
      const horizontal = rule === 0 || rule === 3;
      const axis = horizontal ? 'vertical' : 'horizontal';
      back.disabled = step === 0;
      next.disabled = step === 2;
      next.textContent = step === 2 ? 'Both steps shown' :
        step === 1 ? (rule < 2 ? 'Finish the shift' : 'Finish the scaling') :
        reflect() ? 'Reflect across the ' + axis + ' axis' : 'Move halfway';
      if (active === next && next.disabled) back.focus();
      if (active === back && back.disabled) next.focus();
      move(animate);

      const pts = vertices(step);
      const xs = pts.map(point => point[0]);
      const domain = format(Math.min(...xs)) + ' ≤ x ≤ ' + format(Math.max(...xs));
      const action = ['Subtract k from each input.', 'Add k to each height.',
        'Multiply each height by k.',
        'Divide each input by k. To keep P’s height, the input to f must still be 1. ' +
        format(k) + ' × (' + format(pts[2][0]) + ') = 1, so the new x is ' + format(pts[2][0]) + '.'][rule];
      const description = step === 0 ? 'Where will P land on the final graph? Predict its coordinates, then choose “' + next.textContent + '”.' :
        step === 1 ? (reflect() ? 'The reflection puts each vertex the same distance across the ' + axis + ' axis.' :
          'Each vertex is halfway from its original position to its destination.') : action;
      ctx.current.textContent = description;
      const name = ['Original', 'Intermediate graph', 'Final graph'][step];
      ctx.equation.textContent = 'Target ' + names[rule] + ', k = ' + format(k) + '. ' +
        name + ' · ' + (step ? 'P′ ' : 'P ') + pair(pts[2]) + ' · ' + domain + '.';
      ctx.setResetAvailable(step !== 0 || rule !== 0 || k !== 2);
      if (announce) ctx.status.textContent = description + ' ' + ctx.equation.textContent;
    }
    show(0, false, false);
    return () => {
      rule = 0;
      k = 2;
      show(0, false);
      rules[0].focus();
    };
  }
  return { change: {
    title: 'Track a point through a graph change',
    instruction: 'Choose a rule and a value of k. Find the large square P on the dashed graph. Predict its final position before you move or reflect the graph. Follow the large dot through both steps.',
    setup: change
  } };
}
