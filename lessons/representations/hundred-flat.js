export function specifications(ui) {
  const {button, svg, diagram, svgLabel} = ui;

  function rodsToFlat({scene, current, equation, actions, status, setResetAvailable}) {
    const count = 10, side = 20, openGap = 6;
    const left = (320 - count * side) / 2, top = 28;
    const width = count * side;
    const {art} = diagram(scene, 'hundred-flat-diagram', top + width + 9 * openGap + 5);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let closed = false, running;

    svgLabel(art, 160, 19, 'Striped rod');
    const rows = Array.from({length: count}, (_, row) => {
      const rod = svg(art, 'g', {'data-row': row});
      for (let col = 0; col < count; col++) {
        const x = left + col * side;
        svg(rod, 'rect', {
          'data-column': col, x, y: 0, width: side, height: side,
          fill: row === 0 ? 'var(--soft)' : 'var(--surface)',
          stroke: 'var(--ink)', 'stroke-width': 1,
        });
        if (row === 0) svg(rod, 'path', {
          d: `M ${x + 5} 3 l 10 ${side - 6}`, stroke: 'var(--ink)', 'stroke-width': 1.5,
        });
      }
      return rod;
    });
    const outline = svg(art, 'rect', {
      'data-flat-outline': '', x: left, y: top, width, height: width,
      fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2.5,
    });
    const gather = button(actions, 'gather', 'Join the ten rods');
    const open = button(actions, 'spread', 'Open the flat into rods');
    const syncReset = () => setResetAvailable(closed || Boolean(running));
    function draw(gap) {
      rows.forEach((rod, i) => rod.setAttribute('transform', `translate(0 ${top + i * (side + gap)})`));
      outline.setAttribute('visibility', gap === 0 ? 'visible' : 'hidden');
    }
    const finalGap = () => closed ? 0 : openGap;
    function finish() {
      running = null;
      draw(finalGap());
      syncReset();
    }
    function render() {
      gather.disabled = closed;
      open.disabled = !closed;
      current.textContent = closed
        ? 'One flat holds 100 squares. The striped rod is still the top row. Count across a row or down a column: each has ten squares.'
        : 'Ten rods hold ten squares each. The gaps between rods do not count as squares.';
      equation.textContent = '10 × 10 = 100 ones';
      syncReset();
    }
    function commit(next, reset = false) {
      const from = running?.gap ?? finalGap();
      if (running) cancelAnimationFrame(running.raf);
      closed = next;
      const to = finalGap();
      if (reset || motion.matches || from === to) finish();
      else {
        const start = performance.now();
        const duration = 470 * Math.abs(to - from) / openGap;
        running = {gap: from};
        function tick(now) {
          const t = Math.max(0, Math.min(1, (now - start) / duration));
          if (t === 1) { finish(); return; }
          running.gap = from + (to - from) * (t * t * (3 - 2 * t));
          draw(running.gap);
          running.raf = requestAnimationFrame(tick);
        }
        running.raf = requestAnimationFrame(tick);
      }
      render();
      status.textContent = `${reset ? 'Reset. ' : ''}${current.textContent} ${equation.textContent}`;
    }
    gather.addEventListener('click', () => { if (!closed) commit(true); });
    open.addEventListener('click', () => { if (closed) commit(false); });
    motion.addEventListener('change', () => {
      if (!motion.matches || !running) return;
      cancelAnimationFrame(running.raf);
      finish();
    });
    draw(finalGap());
    render();
    return () => commit(false, true);
  }

  return {
    'rods-to-hundred-flat': {
      title: 'Make one hundred-flat',
      instruction: 'Where will the striped rod end up when the ten rods fit edge to edge? Join them to find out, then open the same flat again.',
      setup: rodsToFlat,
    },
  };
}
