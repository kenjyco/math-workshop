export function specifications(ui) {
  const {button, svg, setAttributes, diagram, svgLabel, dragTab, grip, redrawTab,
    bounds, contains, clamp, interrupt} = ui;
  const ink = 'var(--ink)', paper = 'var(--surface)', piece = 'var(--soft)';
  const accent = 'var(--action-ink)';
  const line = (parent, tag, attributes, width = 1.5) => svg(parent, tag, {
    fill: 'none', stroke: ink, 'stroke-width': width, 'vector-effect': 'non-scaling-stroke', ...attributes,
  });
  const dot = (parent, cx, cy) => svg(parent, 'circle', {cx, cy, r: 3, fill: ink});
  const rotate = (angle, x, y) => `rotate(${angle} ${x} ${y})`;
  const wrap = (i, count) => (i + count) % count;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // Track the displayed angle/position, not the last destination. Reversing a
  // button press mid-turn continues from the same drawn piece.
  function motion(draw, initial, syncReset) {
    let shown = initial, pending = 0;
    const stop = () => { cancelAnimationFrame(pending); pending = 0; };
    const show = value => { shown = value; draw(value); };
    return {
      get busy() { return Boolean(pending); },
      get value() { return shown; },
      snap(value) { stop(); show(value); },
      move(to) {
        stop();
        const from = shown, start = performance.now();
        if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          show(to);
          return;
        }
        function tick(now) {
          const t = clamp((now - start) / 290, 0, 1);
          show(from + (to - from) * (t * t * (3 - 2 * t)));
          if (t < 1) pending = requestAnimationFrame(tick);
          else { pending = 0; syncReset(); }
        }
        pending = requestAnimationFrame(tick);
      },
    };
  }

  function sector(x, y, radius, type) {
    const top = `${x} ${y - radius}`, bottom = `${x} ${y + radius}`;
    const left = `${x - radius} ${y}`;
    if (type === 'quarter') return `M ${x} ${y} L ${left} A ${radius} ${radius} 0 0 1 ${top} Z`;
    return `M ${top} A ${radius} ${radius} 0 0 ${type === 'right' ? 1 : 0} ${bottom} Z`;
  }

  // The radius grip remains attached to the rim during exploration.
  // Only the drawing follows the hand. The state changes on a legal release.
  function mover(view, ctx, rail, stops, motion, opts) {
    const {frame, place, point} = view;
    const marks = stops.map(stop => {
      const p = motion.at(stop);
      return line(rail, 'circle', {cx: p.x, cy: p.y, r: 11, 'stroke-dasharray': '3 3'});
    });
    const tab = dragTab(frame, opts.title, opts.cue);
    function draw(value) {
      opts.draw(value);
      const p = motion.at(value);
      place(tab, p.x, p.y);
    }
    function show(next) {
      marks.forEach((mark, i) => setAttributes(mark, {
        stroke: next === i ? accent : ink, 'stroke-width': next === i ? 3 : 1.5,
        'stroke-dasharray': next === i ? 'none' : '3 3',
      }));
    }
    function candidate(snapshot, event) {
      const p = point(event);
      const adjusted = {x: p.x - snapshot.dx, y: p.y - snapshot.dy};
      const destinations = opts.destinations(snapshot.index);
      const index = contains(bounds(frame), event.clientX, event.clientY)
        ? destinations.find(i => distance(adjusted, motion.at(stops[i])) <= opts.tolerance)
        : undefined;
      return {index, value: index === undefined ? motion.value(adjusted, stops[snapshot.index]) : stops[index]};
    }
    grip(tab, event => {
      opts.begin?.();
      const index = opts.index();
      const p = point(event), center = motion.at(stops[index]);
      return {index, dx: p.x - center.x, dy: p.y - center.y};
    }, [frame], {
      preview(snapshot, event, moved) {
        const result = moved ? candidate(snapshot, event) : {value: stops[snapshot.index]};
        draw(result.value);
        show(result.index);
        redrawTab(tab, ctx.describePreview, result.index === undefined ? opts.hold : opts.ready(result.index));
      },
      clear(snapshot) {
        draw(stops[snapshot.index]);
        show();
        redrawTab(tab, ctx.describePreview, '');
      },
      finish(snapshot, event, moved) {
        if (!moved) return true; // The grip's tap action is the default move.
        const {index} = candidate(snapshot, event);
        if (index !== undefined) opts.commit(index);
        return false;
      },
    });
    tab.addEventListener('click', () => {
      interrupt(frame);
      opts.commit(opts.destinations(opts.index())[0]);
    });
    return draw;
  }

  function turnDisk(ctx, quarters) {
    const {scene, actions, current, equation, status} = ctx;
    const {frame, art, point} = diagram(scene, 'fraction-disk-turn', 229);
    const x = 160, y = 123, r = 87;
    const count = quarters ? 4 : 2, step = 360 / count;
    const names = quarters ? ['upper left', 'upper right', 'lower right', 'lower left'] : ['left', 'right'];
    const share = quarters ? 'fourth' : 'half';
    const outline = quarters ? 'quarter' : 'left';
    let angle = 0, bracket = false;
    const marked = new Set([0]);
    svgLabel(art, x, 21, 'One whole disk');
    svg(art, 'circle', {cx: x, cy: y, r, fill: paper});
    const moving = line(art, 'path', {d: sector(x, y, r, outline), fill: piece, stroke: accent, 'data-shape': 'disk-share'}, 3);
    line(art, 'circle', {cx: x, cy: y, r, 'pointer-events': 'none'});
    line(art, 'path', {d: `M ${x} ${y - r} v ${2 * r}` + (quarters ? ` M ${x - r} ${y} h ${2 * r}` : ''),
      'stroke-dasharray': '4 3', 'pointer-events': 'none'});
    dot(art, x, y).setAttribute('pointer-events', 'none');
    const inner = r - 13;
    const arc = quarters ? `M ${x - inner} ${y} A ${inner} ${inner} 0 0 1 ${x} ${y - inner}` :
      `M ${x} ${y - inner} A ${inner} ${inner} 0 0 0 ${x} ${y + inner}`;
    const traces = names.map((_, i) => line(art, 'path', {d: arc, transform: rotate(i * step, x, y),
      'stroke-dasharray': '3 4', 'pointer-events': 'none', 'data-shape': 'disk-trace'}, 2.5));
    const half = quarters && line(art, 'path', {d: sector(x, y, r + 5, 'right'), stroke: accent,
      'stroke-dasharray': '8 4', 'pointer-events': 'none', 'data-shape': 'right-half-bracket'}, 3);
    const rotation = motion(value => moving.setAttribute('transform', rotate(value, x, y)), 0, syncReset);
    const seat = () => ((Math.round(angle / step) % count) + count) % count;
    const forward = button(actions, 'turn-share', quarters ? 'Turn one fourth clockwise' : 'Turn onto the right half');
    forward.addEventListener('click', () => turn(quarters || seat() === 0 ? 1 : -1));
    let select;
    if (quarters) {
      button(actions, 'reverse-share', 'Turn one fourth counterclockwise').addEventListener('click', () => turn(-1));
      select = button(actions, 'bracket-half', 'Outline the right half');
      select.addEventListener('click', () => { interrupt(frame); bracket = !bracket; announce(); });
      // The sector itself follows the sweep; no separate orbit or landing rings.
      moving.style.cursor = 'grab';
      const directionAt = (a, event) => {
        const p = point(event);
        if (distance(p, {x, y}) < 10) return 0;
        const raw = Math.atan2(p.y - y, p.x - x) * 180 / Math.PI - a;
        return clamp(((raw + 540) % 360) - 180, -step, step);
      };
      grip(moving, event => {
        rotation.snap(angle);
        syncReset();
        const p = point(event);
        return Math.atan2(p.y - y, p.x - x) * 180 / Math.PI;
      }, [frame], {
        preview(a, event, moved) {
          if (!moved) return;
          const delta = directionAt(a, event);
          rotation.snap(angle + delta);
          ctx.describePreview(Math.abs(delta) >= 53 ? 'Release to fit the neighboring fourth.' : 'Sweep the piece around the center.');
        },
        clear() {
          ctx.describePreview('');
          // The host clears before calling finish on release. Only a canceled
          // gesture needs this fallback after finish has had its chance to act.
          queueMicrotask(() => {
            if (!rotation.busy && rotation.value !== angle) { rotation.move(angle); syncReset(); }
          });
        },
        finish(a, event, moved) {
          const delta = directionAt(a, event);
          if (moved && Math.abs(delta) >= 53 && contains(bounds(frame), event.clientX, event.clientY)) turn(Math.sign(delta));
          else { rotation.move(angle); syncReset(); }
          return false;
        },
      });
    }
    function syncReset() { ctx.setResetAvailable?.(angle !== 0 || marked.size > 1 || bracket || rotation.busy); }
    function turn(direction) {
      interrupt(frame);
      angle += direction * step;
      marked.add(seat());
      rotation.move(angle);
      announce();
    }
    function announce(prefix = '') {
      traces.forEach((trace, i) => trace.setAttribute('visibility', marked.has(i) ? 'visible' : 'hidden'));
      if (half) {
        half.setAttribute('visibility', bracket ? 'visible' : 'hidden');
        select.textContent = bracket ? 'Remove the half outline' : 'Outline the right half';
      } else forward.textContent = seat() ? 'Turn back to the left half' : 'Turn onto the right half';
      const trace = marked.size === count ? 'The marked fits fill the disk without gaps or overlaps.' :
        `${marked.size} of ${count} fits marked.`;
      current.textContent = `The piece fits the ${names[seat()]} ${share}. ${trace}` +
        (bracket ? ' The right outline holds two neighboring fourths.' : '');
      equation.textContent = bracket ? '2 neighboring fourths = 1 half' :
        quarters ? '4 equal fourths = 1 whole disk' : '2 equal halves = 1 whole disk';
      status.textContent = prefix + current.textContent;
      syncReset();
    }
    rotation.snap(0);
    announce();
    return () => {
      interrupt(frame);
      angle = 0;
      rotation.snap(0);
      marked.clear();
      marked.add(0);
      bracket = false;
      announce('Reset. ');
    };
  }

  function resizeDisk(ctx) {
    const {scene, current, equation, status} = ctx;
    const view = diagram(scene, 'fraction-disk-size', 249);
    const {frame, art} = view;
    const a = 75, b = 223, y = 111, unit = 26, rimGap = 24;
    const stops = [2 * unit, 3 * unit];
    let size = 0;

    function disk(x, label) {
      svgLabel(art, x, 22, label);
      const rim = line(art, 'circle', {cx: x, cy: y, fill: paper, 'data-shape': 'whole-disk'}, 2);
      const half = line(art, 'path', {fill: piece, 'data-shape': 'disk-half'}, 2);
      const ruler = line(art, 'path', {'data-shape': 'radius-ticks'});
      dot(art, x, y);
      return radius => {
        rim.setAttribute('r', radius);
        half.setAttribute('d', sector(x, y, radius, 'left'));
        // The straight edge of the half is the diameter. Marks on the
        // other side of it use the same radius unit for both disks.
        let d = `M ${x} ${y} h ${radius}`;
        for (let i = unit; i <= radius; i += unit) d += ` M ${x + i} ${y - 4} v 8`;
        ruler.setAttribute('d', d);
      };
    }
    disk(a, 'Disk A')(stops[0]);
    const drawDisk = disk(b, 'Disk B');
    const stem = line(art, 'line', {x1: b, x2: b, 'stroke-dasharray': '3 3'});
    stops.forEach((radius, i) => {
      const stopY = y + radius + rimGap;
      line(art, 'path', {d: `M 179 ${stopY} h 12`});
      svgLabel(art, 144, stopY + 5, `${i + 2} units`);
    });
    const draw = mover(view, ctx, art, stops, {
      at: radius => ({x: b, y: y + radius + rimGap}),
      value: p => clamp(p.y - y - rimGap, ...stops),
    }, {
      index: () => size, destinations: i => [1 - i],
      title: 'Pull the grip down to grow disk B or up to shrink it', cue: '↕', tolerance: 12,
      hold: 'Drag up or down to the other rim stop.', ready: i => `Release at radius ${i + 2}.`,
      draw: radius => {
        drawDisk(radius);
        setAttributes(stem, {y1: y + radius, y2: y + radius + rimGap});
      },
      begin() { resize.snap(stops[size]); syncReset(); },
      commit: next => commit(next, true),
    });
    const choices = ui.element(scene, 'div', 'representation-actions');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Disk B radius');
    scene.insertBefore(choices, frame);
    const controls = stops.map((_, i) => {
      const control = button(choices, 'disk-radius', `Radius ${i + 2} units`);
      control.addEventListener('click', () => { interrupt(frame); if (size !== i) commit(i); });
      return control;
    });
    const resize = motion(draw, stops[0], syncReset);
    function syncReset() { ctx.setResetAvailable?.(size !== 0 || resize.busy); }
    function render() {
      controls.forEach((node, i) => node.setAttribute('aria-pressed', String(size === i)));
      syncReset();
      current.textContent = `Disk A has radius 2 units. Disk B has radius ${size + 2} units. ` +
        (size ? 'Disk B is larger, so its half covers more paper.' : 'The disks and their halves match in size.');
      equation.textContent = 'Each shaded half is 1 of 2 equal shares of its own disk.';
    }
    function commit(next, direct = false) {
      size = next;
      if (direct) resize.snap(stops[size]);
      else resize.move(stops[size]);
      render();
      status.textContent = current.textContent;
    }
    resize.snap(stops[0]);
    render();
    return () => {
      size = 0;
      resize.snap(stops[0]);
      render();
      status.textContent = `Reset. ${current.textContent}`;
    };
  }

  function cutSheets(ctx) {
    const {scene, actions, current, equation, status} = ctx;
    const {art} = diagram(scene, 'fraction-cut-sheets', 331);
    const x = 160, s = 44, left = x - 2 * s, w = 4 * s, h = 2 * s, right = left + w;
    const top = 37, low = 183, cy = low + s;
    let square = 0, triangle = 0;

    function base(y) {
      svg(art, 'rect', {x: left, y, width: w, height: h, fill: paper, 'data-shape': 'sheet'});
    }
    function grid(y, cut) {
      let d = `M ${left} ${y + s} h ${w}`;
      for (let i = 1; i < 4; i++) d += ` M ${left + i * s} ${y} v ${h}`;
      line(art, 'path', {d, opacity: .55, 'data-shape': 'unit-grid'}, 1);
      line(art, 'rect', {x: left, y, width: w, height: h});
      line(art, 'path', {d: cut, 'stroke-dasharray': '4 3', 'data-shape': 'fixed-cut'});
    }
    svgLabel(art, x, 20, 'Middle cut');
    base(top);
    line(art, 'rect', {x, y: top, width: h, height: h, fill: 'var(--rule)'});
    const sliding = line(art, 'rect', {x: left, y: top, width: h, height: h, fill: piece, stroke: accent,
      'fill-opacity': .82, 'data-shape': 'sliding-square'}, 3);
    grid(top, `M ${x} ${top} v ${h}`);
    const slideMotion = motion(shift => sliding.setAttribute('transform', `translate(${shift} 0)`), 0, syncReset);

    svgLabel(art, x, 153, 'Diagonal cut');
    base(low);
    line(art, 'polygon', {points: `${left},${low} ${right},${low + h} ${left},${low + h}`, fill: 'var(--rule)'});
    const turning = line(art, 'polygon', {points: `${left},${low} ${right},${low} ${right},${low + h}`,
      fill: piece, stroke: accent, 'fill-opacity': .82, 'data-shape': 'turning-triangle'}, 3);
    grid(low, `M ${left} ${low} L ${right} ${low + h}`);
    art.append(turning); // The turning piece passes over the fixed cut and grid.
    const gridOnPiece = svg(art, 'g', {'pointer-events': 'none'});
    line(gridOnPiece, 'path', {d: `M ${left + s} ${low} v ${s / 2} M ${x} ${low} v ${s} M ${right - s} ${low} v ${1.5 * s} M ${x} ${cy} h ${2 * s}`, opacity: .65}, 1);
    dot(art, x, cy);
    const turnMotion = motion(angle => {
      turning.setAttribute('transform', rotate(angle, x, cy));
      gridOnPiece.setAttribute('transform', rotate(angle, x, cy));
    }, 0, syncReset);
    const slide = button(actions, 'slide-square', 'Slide square onto its partner');
    const turn = button(actions, 'turn-triangle', 'Half-turn triangle onto its partner');
    function syncReset() { ctx.setResetAvailable?.(Boolean(square || triangle || slideMotion.busy || turnMotion.busy)); }
    slide.addEventListener('click', () => { square = 1 - square; slideMotion.move(square * h); announce(); });
    turn.addEventListener('click', () => { triangle = 1 - triangle; turnMotion.move(triangle * 180); announce(); });
    function render() {
      syncReset();
      slide.textContent = square ? 'Slide square back' : 'Slide square onto its partner';
      turn.textContent = triangle ? 'Turn triangle back' : 'Half-turn triangle onto its partner';
      current.textContent = (square ? 'The squares match edge to edge; the left seat is empty.' :
        'The two squares fill the middle-cut sheet.') + ' ' +
        (triangle ? 'The triangles match edge to edge; the upper seat is empty.' :
          'The two triangles fill the diagonal-cut sheet.') + ' The square and triangle have different outlines.';
      equation.textContent = 'Each whole: 4 × 2 = 8 square units. Each half: 4 square units.';
    }
    function announce(prefix = '') {
      render();
      status.textContent = prefix + current.textContent;
    }
    slideMotion.snap(0);
    turnMotion.snap(0);
    render();
    return () => {
      square = triangle = 0;
      slideMotion.snap(0);
      turnMotion.snap(0);
      announce('Reset. ');
    };
  }

  return {
    'rotate-disk-share-two-halves': {
      title: 'Fit two halves in one disk',
      instruction: 'Do the two halves match? Turn the shaded half around the center and watch its edges fit on the other side. Turn it back to rebuild the disk.',
      setup: ctx => turnDisk(ctx, false),
    },
    'rotate-disk-share-four-fourths': {
      title: 'Fit four fourths in one disk',
      instruction: 'How do four matching pieces fill one disk? Turn the shaded piece or sweep it around the center. Outline the right half to see how many fourths fit.',
      setup: ctx => turnDisk(ctx, true),
    },
    'disk-reference-size': {
      title: 'Change the whole disk',
      instruction: 'Do two halves cover the same amount of paper if their wholes have different sizes? Choose a radius or pull disk B’s rim grip. Each disk stays cut in half.',
      setup: resizeDisk,
    },
    'same-area-two-cuts': {
      title: 'Fit halves with two different outlines',
      instruction: 'How can a square and a triangle each be half? Slide or turn the shaded piece onto its partner, then return it. The two whole sheets are the same size.',
      setup: cutSheets,
    },
  };
}
