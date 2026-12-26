// Keep one reference scale while the learner chooses a multiple or changes the rate.
export function specifications({element, button, svg}) {
  const ink = '#223950', teal = '#08656b', rust = '#944714', pale = '#d3ede9';
  function paper(ctx, height) {
    const frame = element(ctx.scene, 'div', 'representation-diagram');
    return svg(frame, 'svg', {viewBox: '0 0 300 ' + height, 'aria-hidden': 'true'});
  }
  function label(g, x, y, value) {
    const node = svg(g, 'text', {x, y});
    node.textContent = value;
    return node;
  }
  function line(g, x1, y1, x2, y2, stroke = ink, width = 2) {
    return svg(g, 'line', {x1, y1, x2, y2, stroke, 'stroke-width': width});
  }
  function circle(g, cx, cy, r, fill) {
    return svg(g, 'circle', {cx, cy, r, fill, stroke: ink, 'stroke-width': 1.5});
  }
  function choices(ctx, name, values, format, choose) {
    const group = element(ctx.actions, 'div', 'representation-actions');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', name);
    const buttons = values.map(value => {
      const item = button(group, 'step', format(value));
      item.addEventListener('click', () => choose(value));
      return item;
    });
    return value => buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(value === values[i])));
  }
  function report(ctx, changed, sentence, equation, speak) {
    ctx.setResetAvailable(changed);
    ctx.current.textContent = sentence;
    ctx.equation.textContent = equation;
    if (speak) ctx.status.textContent = sentence + ' ' + equation;
  }
  function beads(ctx) {
    const art = paper(ctx, 234);
    const rows = [];
    for (let i = 0; i < 4; i++) {
      const row = svg(art, 'g', {transform: 'translate(0 ' + (28 + i * 50) + ')'});
      rows.push(row);
      line(row, 24, 0, 276, 0);
      for (let j = 0; j < 5; j++) {
        const x = 46 + 52 * j;
        circle(row, x, 0, 19, j < 2 ? pale : '#ffe1c2');
        if (j >= 2) for (const dy of [-6, 0, 6]) line(row, x - 14, dy, x + 14, dy, rust, 3);
      }
    }
    const left = label(art, 72, 225, ''), right = label(art, 205, 225, '');
    const select = choices(ctx, 'Repeats', [1, 2, 3, 4], n => n === 1 ? '1 repeat' : n + ' repeats', show);
    function show(n, speak = true) {
      select(n);
      rows.forEach((row, i) => row.setAttribute('visibility', i < n ? 'visible' : 'hidden'));
      left.textContent = 2*n + ' plain';
      right.textContent = 3*n + ' striped';
      report(ctx, n !== 1, 'Each row adds two plain and three striped beads. ' + 2*n + ' of the ' + 5*n + ' beads are plain.',
        'Plain to striped · ' + 2*n + ':' + 3*n + '   •   Plain share · ' + 2*n + '/' + 5*n, speak);
    }
    show(1, false);
    return () => show(1);
  }
  function kits(ctx) {
    const art = paper(ctx, 306);
    label(art, 52, 18, 'Clips');
    label(art, 153, 303, 'Flags');
    for (let x = 0; x <= 8; x++) {
      line(art, 38 + x*30, 34, 38 + x*30, 258, x ? '#afc4ca' : ink, x ? 1 : 2);
      label(art, 38 + x*30, 279, x);
    }
    for (let y = 0; y <= 16; y++) {
      line(art, 38, 258 - y*14, 278, 258 - y*14, y ? '#afc4ca' : ink, y ? 1 : 2);
      if (y % 2 === 0) label(art, 17, 263 - y*14, y);
    }
    const guides = svg(art, 'g', {'stroke-dasharray': '5 3'});
    const across = line(guides, 38, 0, 0, 0, rust, 3);
    const down = line(guides, 0, 0, 0, 258, rust, 3);
    const points = [1,2,3,4].map(i => circle(art, 38 + i*60, 0, 6, teal));
    const ring = circle(art, 0, 0, 10, 'none');
    ring.setAttribute('stroke', rust);
    ring.setAttribute('stroke-width', 3);
    let n = 3, clips = 3;
    const amount = choices(ctx, 'Number of kits', [1,2,3,4], i => i === 1 ? '1 kit' : i + ' kits', i => show(i, clips));
    const recipe = choices(ctx, 'Clips for two flags', [3,4], c => c + ' clips per kit', c => show(n, c));
    function show(count, perKit, speak = true) {
      n = count;
      clips = perKit;
      amount(n);
      recipe(clips);
      const x = 38 + n*60, y = 258 - n*clips*14;
      for (const node of [across, down]) {
        node.setAttribute('y1', y);
        node.setAttribute('x2', x);
      }
      across.setAttribute('y2', y);
      down.setAttribute('x1', x);
      ring.setAttribute('cx', x);
      ring.setAttribute('cy', y);
      points.forEach((point, i) => point.setAttribute('cy', 258 - (i + 1)*clips*14));
      report(ctx, n !== 3 || clips !== 3,
        'The ring marks ' + 2*n + ' flags and ' + n*clips + ' clips. Each dot represents a whole number of kits.',
        n + ' × (2 flags, ' + clips + ' clips) → (' + 2*n + ', ' + n*clips + ')', speak);
    }
    show(3, 3, false);
    return () => show(3, 3);
  }
  function ride(ctx) {
    const art = paper(ctx, 210);
    label(art, 150, 19, 'Minutes');
    label(art, 150, 201, 'Kilometers');
    const intervals = [];
    for (const y of [64, 142]) line(art, 22, y, 278, y);
    const timeBar = line(art, 22, 64, 22, 64, rust, 7);
    const distanceBar = line(art, 22, 142, 22, 142, teal, 7);
    const joint = line(art, 22, 64, 22, 142, ink, 2);
    joint.setAttribute('stroke-dasharray', '5 4');
    for (let i = 0; i <= 4; i++) {
      const x = 22 + i*64;
      line(art, x, 55, x, 73);
      label(art, x, 46, i*15);
      intervals.push(circle(art, 22, 142, 5, 'white'));
    }
    for (let i = 0; i <= 20; i++) {
      const x = 22 + i*12.8;
      const height = i % 5 ? 4 : 9;
      line(art, x, 142 - height, x, 142 + height);
      if (i % 5 === 0) label(art, x, 171, i);
    }
    intervals.forEach(dot => art.append(dot));
    let quarters = 3, km = 4;
    const elapsed = choices(ctx, 'Time', [1,2,3,4], n => 15*n + ' min', n => show(n, km));
    const pace = choices(ctx, 'Distance in 45 minutes', [4,5], d => d*3 + ' km in 45 min', d => show(quarters, d));
    function show(n, d, speak = true) {
      quarters = n;
      km = d;
      elapsed(n);
      pace(d);
      const x = 22 + n*64;
      timeBar.setAttribute('x2', x);
      distanceBar.setAttribute('x2', 22 + n*d*12.8);
      joint.setAttribute('x1', x);
      joint.setAttribute('x2', 22 + n*d*12.8);
      intervals.forEach((dot,i) => {
        dot.setAttribute('cx', 22 + i*d*12.8);
        dot.setAttribute('fill', i <= n ? teal : 'white');
      });
      report(ctx, n !== 3 || d !== 4, 'Each step is 15 minutes. The distance scale reads ' + d + ' km per step.',
        n*15 + ' min → ' + n + ' × ' + d + ' km = ' + n*d + ' km', speak);
    }
    show(3, 4, false);
    return () => show(3, 4);
  }
  function club(ctx) {
    const art = paper(ctx, 221);
    const cells = [];
    for (let i = 0; i < 20; i++) {
      const x = 10 + i%5 * 56, y = 8 + Math.floor(i/5)*44;
      const box = svg(art, 'rect', {x, y, width: 56, height: 44, stroke: ink});
      const dots = [0,1,2,3].map(j => circle(art, x + 16 + j%2*24, y + 12 + Math.floor(j/2)*20, 6, teal));
      cells.push({box, dots});
    }
    const caption = label(art, 150, 209, '');
    let count = 7, total = 80;
    const share = choices(ctx, 'Percent walking', [4,5,6,7], n => n*5 + '%', n => show(n, total));
    const size = choices(ctx, 'Whole group', [60,80], t => t + ' members', t => show(count, t));
    function show(n, t, speak = true) {
      count = n;
      total = t;
      share(n);
      size(t);
      const unit = t/20;
      cells.forEach(({box, dots}, i) => {
        box.setAttribute('fill', i < n ? pale : 'white');
        dots.forEach((dot,j) => {
          dot.setAttribute('visibility', j < unit ? 'visible' : 'hidden');
          dot.setAttribute('fill', i < n ? teal : 'white');
        });
      });
      caption.textContent = '5% per box · ' + unit + ' members';
      report(ctx, n !== 7 || t !== 80, n + ' of 20 boxes have solid dots. Each dot is one club member.',
        n*5 + '% of ' + t + ' = ' + n + ' × ' + unit + ' = ' + n*unit + ' walkers', speak);
    }
    show(7, 80, false);
    return () => show(7, 80);
  }
  return {
    'repeat-beads': {title: 'Repeat the bead group', instruction: 'Choose a number of rows. What happens to the fraction of plain beads?', setup: beads},
    'compare-kits': {title: 'Compare clip counts', instruction: 'Choose a kit count. Switch suppliers and follow the ring. Each grid interval is one item.', setup: kits},
    'ride-time': {title: 'Match time to distance', instruction: 'Choose a time, then change the pace. Follow the dashed link. Each small tick below is 1 km. Dots mark 15-minute steps at this pace.', setup: ride},
    'club-share': {title: 'Change the whole club', instruction: 'Choose a percent. Switch club sizes and count the solid dots from the top left, row by row.', setup: club}
  };
}
