export function specifications(ui) {
  return {
    'refine-mat': {
      title: 'Change the size of the square tiles',
      instruction: 'How many tiles will cover the same mat if each tile edge is half as long? Watch the dashed square as the cuts appear.',
      setup({scene, current, equation, actions, status, setResetAvailable}) {
        const {art} = ui.diagram(scene, 'fractional-tiles', 290);
        const left = 60;
        const top = 29;
        const unit = 192;
        const ink = 'var(--ink)';
        const line = (group, x1, y1, x2, y2) =>
          ui.svg(group, 'line', {x1, y1, x2, y2, stroke: ink});
        ui.svg(art, 'rect', {x: left, y: top, width: unit, height: unit, fill: 'var(--surface)', stroke: ink});
        const matTop = top + unit / 2;
        ui.svg(art, 'rect', {x: left, y: matTop, width: 3 * unit / 4, height: unit / 2, fill: 'var(--soft)'});
        const finer = ui.svg(art, 'g', {});
        const subdivisions = [];
        for (let i = 1; i < 8; i++) {
          const offset = i * unit / 8;
          const group = i % 2 ? finer : art;
          const vertical = line(group, left + offset, top, left + offset, top + unit);
          const horizontal = line(group, left, top + offset, left + unit, top + offset);
          if (i % 2) subdivisions.push(vertical, horizontal);
        }
        ui.svg(art, 'rect', {x: left, y: matTop, width: unit * 3 / 4, height: unit / 2,
          fill: 'none', stroke: ink, 'stroke-width': 3});
        ui.svg(art, 'rect', {x: left, y: top + 3 * unit / 4, width: unit / 4, height: unit / 4,
          fill: 'none', stroke: 'var(--action)', 'stroke-width': 3, 'stroke-dasharray': '5 3'});
        ui.svgLabel(art, left + unit / 2, 16, 'Outer square: 1 m²');
        ui.svgLabel(art, left + 3 * unit / 8, top + unit + 23, '¾ m');
        ui.svgLabel(art, left - 22, matTop + unit / 4, '½ m');
        ui.svgLabel(art, 160, 276, 'Dashed outline: one original tile');

        let fine = false;
        let progress = 0;
        let frame = 0;
        const quarter = ui.button(actions, 'tile-size', 'Show quarter-meter tiles');
        const eighth = ui.button(actions, 'tile-size', 'Show eighth-meter tiles');
        function draw(amount) {
          progress = amount;
          // Each new line grows along the actual cut. At zero the old grid is fully restored.
          finer.style.visibility = amount ? 'visible' : 'hidden';
          for (const cut of subdivisions) {
            cut.setAttribute('stroke-dasharray', String(unit));
            cut.setAttribute('stroke-dashoffset', String(unit * (1 - amount)));
          }
        }
        function choose(next, animate = true) {
          cancelAnimationFrame(frame);
          fine = next;
          quarter.disabled = !fine;
          eighth.disabled = fine;
          quarter.setAttribute('aria-pressed', String(!fine));
          eighth.setAttribute('aria-pressed', String(fine));
          setResetAvailable(fine);
          current.textContent = fine
            ? 'The mat spans six tiles across and four up. The dashed tile now holds four smaller tiles.'
            : 'The mat spans three tiles across and two up. The dashed square is one quarter-meter tile.';
          equation.textContent = fine
            ? '6 × 4 = 24 tiles. 24 of 64 tiles in 1 m² = 3/8 m².'
            : '3 × 2 = 6 tiles. 6 of 16 tiles in 1 m² = 3/8 m².';
          status.textContent = current.textContent + ' ' + equation.textContent;
          const end = Number(fine);
          if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
            draw(end);
            return;
          }
          const start = progress;
          const began = performance.now();
          function step(now) {
            const t = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (now - began) / 450);
            draw(start + (end - start) * t);
            if (t < 1) frame = requestAnimationFrame(step);
          }
          frame = requestAnimationFrame(step);
        }
        quarter.addEventListener('click', () => choose(false));
        eighth.addEventListener('click', () => choose(true));
        choose(false, false);
        return () => choose(false, false);
      },
    },
  };
}
