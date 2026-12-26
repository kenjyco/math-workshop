const ink = 'var(--ink)', blue = 'var(--action-ink)', soft = 'var(--soft)', paper = 'var(--surface)';
const letters = 'ABCD';
const add = (a, b) => a.map((n, i) => n + b[i]);
const sub = (a, b) => a.map((n, i) => n - b[i]);
const mul = (p, k) => p.map(n => n * k);
const dot = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0);
const cross = ([x, y], [u, v]) => x * v - y * u;
const mid = (a, b) => mul(add(a, b), .5);
const between = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => add(a, mul(sub(b, a), t));
const length = p => Math.hypot(...p);
const unit = p => mul(p, 1 / length(p));
const rad = degrees => degrees * Math.PI / 180;
const rotate = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const angle = ([x, y]) => Math.atan2(y, x);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const cycle = (i, n) => (i % n + n) % n;
const xy = p => p.join(',');
const word = s => s[0].toUpperCase() + s.slice(1);

export function specifications(ui) {
  const {svg, diagram, button, grip, dragTab, redrawTab, interrupt, contains, bounds, clamp} = ui;
  function line(g, [x1, y1], [x2, y2], attrs = {}) {
    svg(g, 'line', {x1, y1, x2, y2, stroke: ink, 'stroke-width': 2, ...attrs});
  }
  function path(g, points, attrs = {}, closed = false) {
    svg(g, closed ? 'polygon' : 'polyline', {points: points.map(xy).join(' '), fill: 'none',
      stroke: ink, 'stroke-width': 2, 'stroke-linejoin': 'round', ...attrs});
  }
  function rim(g, [cx, cy], rx, ry, attrs = {}) {
    svg(g, 'ellipse', {cx, cy, rx, ry, fill: 'none', stroke: ink, 'stroke-width': 2, ...attrs});
  }
  function label(g, [x, y], text, size = 15) {
    const node = svg(g, 'text', {x, y, 'dominant-baseline': 'central', style: `font-size:${size}px`});
    node.textContent = text;
    return node;
  }
  const dash = {'stroke-dasharray': '5 4'};
  const guide = {stroke: blue, ...dash};
  const strong = {stroke: blue, 'stroke-width': 4};
  const gridInk = {stroke: 'var(--boundary)', 'stroke-width': .65};
  function grid(g, center, step, n, a = 0) {
    const pos = p => add(center, rotate(mul(p, step), a));
    for (let i = -n; i <= n; i++) {
      line(g, pos([i, -n]), pos([i, n]), gridInk);
      line(g, pos([-n, i]), pos([n, i]), gridInk);
    }
  }
  const near = (a, b, r = 19) => length(sub(a, b)) <= r;
  const nearest = (p, targets, r = 19) => {
    const distances = targets.map(t => length(sub(t, p)));
    const best = Math.min(...distances);
    return best <= r ? distances.indexOf(best) : -1;
  };
  function instrument(context, height, start, draw, describe, kind = 'shapes', motion) {
    const {scene, describePreview, current, equation, actions, status} = context;
    const {frame, art, place, point} = diagram(scene, kind, height);
    let state = start, shown = start, showing = null, animation = 0, feedback = '';
    const synchronize = [];
    const syncReset = (preview = false) => {
      if (kind !== 'polygon-trace') context.setResetAvailable?.(JSON.stringify(state) !== JSON.stringify(start) ||
        Boolean(feedback || animation || preview));
    };
    function cancel() { if (animation) cancelAnimationFrame(animation); animation = 0; }
    function choices(name) {
      const group = ui.element(scene, 'div', 'representation-actions');
      group.setAttribute('role', 'group'); group.setAttribute('aria-label', name);
      return group;
    }
    function paint(s, preview = null) {
      art.replaceChildren();
      draw(art, s, preview);
    }
    function render(message, announce = true) {
      paint(state);
      synchronize.forEach(sync => sync(state));
      const [text, relation] = describe(state);
      current.textContent = [feedback, text].filter(Boolean).join(' ');
      equation.textContent = relation;
      if (announce) status.textContent = [message, current.textContent, relation].filter(Boolean).join(' ');
      syncReset();
    }
    function commit(next, message, animate = false) {
      interrupt(frame);
      const from = shown, view = showing;
      cancel(); state = shown = next; showing = null; feedback = '';
      render(message);
      if (!animate || !motion || !motion(from, next, 0, view) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const begin = performance.now();
      function sample(t) {
        const frame = motion(from, next, t, view);
        shown = frame.state ?? next;
        showing = frame.view ?? null;
        paint(shown, showing);
      }
      function tick(now) {
        const t = clamp((now - begin) / 460, 0, 1);
        if (t === 1 || frame.closest('[hidden]')) {
          animation = 0; shown = state; showing = null; paint(state); syncReset(); return;
        }
        sample(t * t * (3 - 2 * t));
        animation = requestAnimationFrame(tick);
      }
      sample(0);
      animation = requestAnimationFrame(tick);
      syncReset();
    }
    function control(text, change, {legal = () => true, limit, pressed, name,
      parent = actions, native = false, appearance} = {}) {
      const b = button(parent, 'step', text);
      synchronize.push(s => {
        if (name) b.textContent = name(s);
        b.setAttribute('aria-disabled', String(!legal(s)));
        if (native || kind !== 'polygon-trace') b.disabled = !legal(s);
        if (pressed) b.setAttribute('aria-pressed', String(pressed(s)));
        appearance?.(b, s);
      });
      b.addEventListener('click', () => {
        if (legal(state)) {
          const next = change(state);
          if (next !== state) commit(next, '', true);
        } else reject(typeof limit === 'function' ? limit(state) : limit || 'That move does not fit here.');
      });
      return b;
    }
    function reject(message) {
      interrupt(frame);
      cancel(); shown = state; showing = null; feedback = message; render('', true);
    }
    // Moving tabs stay outside the SVG subtree so capture survives diagram redraws.
    // Offset is measured on press: grabbing the side of a tab does not shift a landing.
    function handle(title, cue, position, sample, {legal = () => true, show = position, rejectDrop} = {}) {
      const tab = dragTab(frame, title, cue);
      synchronize.push(s => {
        tab.hidden = !legal(s);
        // .representation-tab sets display:grid; explicitly hide inactive grips.
        tab.style.display = legal(s) ? '' : 'none';
        place(tab, ...position(s));
      });
      const local = e => { const {x, y} = point(e); return [x, y]; };
      grip(tab, e => {
        cancel(); shown = state; showing = null; paint(state); syncReset();
        return {s: state, offset: sub(position(state), local(e)), scratch: {}};
      }, [frame], {
        preview({s, offset, scratch}, e, moved) {
          const p = add(local(e), offset);
          const result = sample(s, p, scratch, moved);
          paint(result.preview ?? s, result);
          place(tab, ...show(result.preview ?? s, result));
          redrawTab(tab, describePreview, result.text);
          syncReset(moved);
        },
        clear() {
          paint(state);
          place(tab, ...position(state));
          redrawTab(tab, describePreview, '');
          syncReset();
        },
        finish({s, offset, scratch}, e, moved) {
          if (!moved || !contains(bounds(frame), e.clientX, e.clientY)) {
            if (moved) reject('Released outside the drawing. No change.');
            return false;
          }
          const result = sample(s, add(local(e), offset), scratch, true);
          if (result.next) commit(result.next, result.message);
          else reject(result.limit ?? rejectDrop ?? 'No matching landing there. No change.');
          return false;
        },
      });
    }
    return {control, handle, choices, mount() { render('', false); return () => commit(start, 'Reset.'); }};
  }

  function tracePolygon(context) {
    const modes = ['Triangle', 'Quadrilateral'];
    const examples = [[[80, 170], [220, 170], [140, 70]], [[80, 90], [220, 70], [240, 170], [100, 190]]];
    const make = kind => ({kind, raised: false, steps: 0});
    const count = s => examples[s.kind].length;
    const closed = s => s.steps === count(s);
    const nextCorner = s => (s.steps + 1) % count(s);
    const choices = ui.element(context.scene, 'div', 'representation-actions representation-polygon-modes');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Choose an outline');
    const w = instrument(context, 220, make(0), (g, s) => {
      context.setResetAvailable?.(s.kind !== 0 || s.raised || s.steps !== 0);
      // A reversible edit gives a second simple outline with the same attributes.
      const points = examples[s.kind].map((p, i) => i === 1 && s.raised ? add(p, [0, -20]) : p);
      if (closed(s)) path(g, points, {fill: soft, stroke: 'none'}, true);
      for (let i = 0; i < s.steps; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        line(g, a, b, strong);
        const normal = rotate(unit(sub(b, a)), Math.PI / 2);
        label(g, add(mid(a, b), mul(normal, 15)), String(i + 1));
      }
      points.forEach((p, i) => {
        if (!i) rim(g, p, 11, 11, {stroke: blue});
        if (!closed(s) && i === nextCorner(s)) rim(g, p, 16, 16, guide);
        const radius = i === s.steps % points.length ? 6 : 3;
        rim(g, p, radius, radius, {fill: radius === 6 ? blue : ink});
        // Keep the name outside the outline and clear of the next-corner ring.
        const offset = s.kind ? [[-25, 0], [25, 0], [25, 0], [-25, 0]] :
          [[-25, 0], [25, 0], [0, -26]];
        label(g, add(p, offset[i]), letters[i]);
      });
    }, s => closed(s) ? [
      s.raised ? 'B moved up. The outline still closes at A.' : 'Back at A. The outline is closed.',
      `${count(s)} straight sides · ${count(s)} corners`,
    ] : [
      `${s.steps ? 'Open path.' : 'Start at A.'} Join ${letters[s.steps]} to ${letters[nextCorner(s)]}.`,
      `${s.steps} of ${count(s)} sides traced`,
    ], 'polygon-trace');
    function emphasize(b, selected) {
      b.style.backgroundColor = b.disabled ? '' : selected ? blue : paper;
      b.style.color = b.disabled ? '' : selected ? paper : blue;
    }
    modes.forEach((mode, kind) => w.control(mode, s => s.kind === kind ? s : make(kind), {
      parent: choices, pressed: s => s.kind === kind, appearance: (b, s) => emphasize(b, s.kind === kind),
    }));
    w.control('Trace next side', s => ({...s, steps: s.steps + 1}), {
      native: true, legal: s => !closed(s), appearance: (b, s) => emphasize(b, !closed(s)),
    });
    w.control('Undo last side', s => ({...s, steps: s.steps - 1}), {
      native: true, legal: s => s.steps > 0, appearance: b => emphasize(b, false),
    });
    w.control('Move corner B up', s => ({...s, raised: !s.raised}), {
      native: true, legal: closed, name: s => s.raised ? 'Move corner B back' : 'Move corner B up',
      appearance: (b, s) => { b.hidden = !closed(s); emphasize(b, false); },
    });
    return w.mount();
  }

  // Unit squares use the flat net's own axes. Back inherits Right's hinge.
  function cubeFaces(stage) {
    const turn = i => clamp(stage - i, 0, 1) * Math.PI / 2;
    const hingeX = (pivot, a) => ([x, y, z]) => {
      const [u, w] = rotate([x - pivot, z], a);
      return [u + pivot, y, w];
    };
    const hingeY = (pivot, a) => ([x, y, z]) => {
      const [v, w] = rotate([y - pivot, z], a);
      return [x, v + pivot, w];
    };
    const right = hingeX(1, turn(1));
    const back = hingeX(2, turn(2));
    return [
      ['Left', -1, 0, hingeX(0, -turn(0))], ['Front', 0, 0, p => p],
      ['Right', 1, 0, right], ['Back', 2, 0, p => right(back(p))],
      ['Top', 0, -1, hingeY(0, -turn(3))], ['Bottom', 0, 1, hingeY(1, turn(4))],
    ].map(([name, x, y, transform]) => ({name, corners: [[x,y,0], [x+1,y,0], [x+1,y+1,0], [x,y+1,0]].map(transform)}));
  }
  function foldCube(context) {
    const start = {stage: 0, opposite: false};
    const facesByStep = ['Left', 'Right', 'Back', 'Top', 'Bottom'];
    const hinges = [[1,2], [0,3], [0,3], [3,2], [0,1]];
    function camera([x,y,z], opposite) {
      // Orthographic yaw and pitch; last coordinate is depth toward the viewer.
      const [u, w] = rotate([x - .5, z - .5], rad(between(35, -145, opposite)));
      const [v, d] = rotate([y - .5, w], rad(between(26, -26, opposite)));
      return [150 + 57 * u, 112 + 57 * v, -d];
    }
    const step = (s, d) => ({stage: s.stage + d, opposite: false});
    const w = instrument(context, 242, start, (g, s, view) => {
      const stage = view?.stage ?? s.stage, pose = view?.pose ?? Number(s.opposite);
      const hingeStep = view?.hingeStep ?? Math.min(s.stage, 4);
      const faces = cubeFaces(stage).map(({name, corners}) => {
        const p = corners.map(pt => camera(pt, pose));
        const flat = p.map(([x,y]) => [x,y]);
        return {name, p: flat, front: cross(sub(flat[1], flat[0]), sub(flat[3], flat[0])) > 0,
          depth: p.reduce((n, pt) => n + pt[2] / 4, 0)};
      });
      faces.sort((a,b) => a.depth - b.depth).forEach(({name, p, front}) => {
        if (stage === 5 && !front) return;
        path(g, p, {fill: name === facesByStep[hingeStep] && stage < 5 ? 'var(--rule)' : front ? soft : paper}, true);
        if (stage < 5 && name === facesByStep[hingeStep]) {
          const [a, b] = hinges[hingeStep];
          line(g, p[a], p[b], {...strong, ...dash});
        }
        // Back slips behind Left as the belt closes. Do not show a clipped name.
        if (name === 'Back' && stage > 1 && stage < 5) return;
        if (Math.abs(cross(sub(p[1], p[0]), sub(p[3], p[0]))) > 1000) {
          label(g, mid(p[0], p[2]), name, name === 'Bottom' ? 11 : 12);
        }
      });
      function matchingEdge(name, [a,b]) {
        const p = faces.find(f => f.name === name).p;
        line(g, p[a], p[b], {stroke: blue, 'stroke-width': 2.5});
        rim(g, mid(p[a], p[b]), 3, 3, {fill: paper, stroke: blue});
      }
      if (hingeStep === 2 && stage < 4) {
        matchingEdge('Left', [0,3]);
        matchingEdge('Back', [1,2]);
      }
      label(g, [160, 226], stage === 5 ? 'Closed cube · 6 faces' :
        hingeStep === 2 ? 'Dashed hinge · marked edges meet' : `Dashed edge: ${facesByStep[hingeStep]} hinge`, 13);
    }, s => {
      const notes = [
        'Flat net. Left, Front, Right and Back make a belt. Top and Bottom each share an edge with Front.',
        'Left turns a quarter turn on its edge with Front.',
        'Right turns a quarter turn on its edge with Front, carrying Back with it.',
        'Back turns a quarter turn on its edge with Right and meets Left. The belt is closed.',
        'Top turns a quarter turn on its Front hinge. Bottom is still open.',
        s.opposite ? 'Closed cube. See Back, Right and Bottom. Front, Left and Top are on the other side.' :
          'Closed cube. See Front, Left and Top. Back, Right and Bottom are on the other side.',
      ];
      return [notes[s.stage], '4 belt squares + Top + Bottom = 6 square faces'];
    }, 'shapes', (a, b, t, view) => {
      const from = view?.stage ?? a.stage, pose = view?.pose ?? Number(a.opposite);
      if (from === b.stage && pose === Number(b.opposite)) return null;
      return {view: {stage: between(from, b.stage, t), pose: between(pose, Number(b.opposite), t),
        hingeStep: Math.min(4, Math.floor(Math.min(from, b.stage)))}};
    });
    w.control('Fold Left', s => step(s, 1), {legal: s => s.stage < 5,
      name: s => s.stage === 5 ? 'All faces folded' : `Fold ${facesByStep[s.stage]}`});
    w.control('Unfold last face', s => step(s, -1), {legal: s => s.stage > 0,
      name: s => s.stage === 0 ? 'Unfold last face' : `Unfold ${facesByStep[s.stage - 1]}`});
    w.control('See opposite faces', s => ({...s, opposite: !s.opposite}), {legal: s => s.stage === 5,
      name: s => s.opposite ? 'See first three faces' : 'See opposite faces'});
    return w.mount();
  }
  function traceCylinder(context) {
    const start = {lifted: false, flipped: false, traces: [false, false], overlay: false};
    const radius = 45, depth = .38, axis = [135, 159];
    const index = s => Number(s.flipped);
    const traceable = s => !s.lifted && !s.traces[index(s)];
    const traced = s => ({...s, traces: s.traces.map((has, i) => has || i === index(s))});
    const lifted = s => ({...s, lifted: !s.lifted});
    const flipped = s => ({...s, flipped: !s.flipped});
    const ground = [axis[0], axis[1] + 48];
    const disk = (g, p, style) => rim(g, p, radius, depth * radius, style);
    const w = instrument(context, 415, start, (g, s, view) => {
      const lift = view?.lift ?? Number(s.lifted), flip = view?.flip ?? index(s);
      const a = Math.PI * flip;
      const project = ([x,y,z]) => add(add(axis, [0, -57 * lift]), add(rotate([x,y], a), [0, depth * z]));
      // The flat paper and both rigid can rims use the same projection.
      const sheet = [[-102,-67], [87,-67], [115,64], [-74,64]].map(([x,z]) => add(ground, [x, z * depth]));
      path(g, sheet, {fill: paper, stroke: 'var(--boundary)'}, true);
      if (s.traces[index(s)] && view?.trace === undefined) disk(g, ground, {stroke: blue, 'stroke-width': 4});
      const r = (y,t) => project([radius * Math.cos(t), y, radius * Math.sin(t)]);
      const ring = y => Array.from({length: 64}, (_, i) => r(y, i * Math.PI / 32));
      const ends = [-48, 48].map(y => ({id: y < 0 ? 'B' : 'A', y, center: project([0,y,0]), ring: ring(y)}));
      // The orthographic view mixes height and depth. Draw the farther end first.
      ends.sort((a,b) => a.center[1] - b.center[1]);
      const side = [r(-48,0), r(48,0), r(48,Math.PI), r(-48,Math.PI)];
      path(g, ends[1].ring, {fill: soft}, true);
      path(g, side, {fill: soft, stroke: 'none'}, true);
      line(g, side[0], side[1]); line(g, side[2], side[3]);
      const visibleRim = Array.from({length: 33}, (_, i) => r(ends[1].y, i * Math.PI / 32));
      path(g, visibleRim);
      path(g, ends[0].ring, {fill: paper}, true);
      label(g, ends[0].center, `End ${ends[0].id}`);
      if (!lift) {
        label(g, [47, 124], 'Curved side', 13);
        line(g, [89, 129], [106, 149], {stroke: 'var(--boundary)'});
      } else label(g, add(mid(ends[0].center, ends[1].center), [0, 3]), 'Curved side', 13);
      if (!lift) {
        label(g, [55, 161], `End ${s.flipped ? 'B' : 'A'}`, 13);
        line(g, [70,166], [93,199], gridInk);
      }
      const trace = (center, yScale, portion, attrs) => {
        const a = portion * 2 * Math.PI;
        const n = Math.max(2, Math.ceil(a * 12));
        path(g, Array.from({length: n + 1}, (_, i) => add(center, [radius * Math.cos(a*i/n),
          yScale * radius * Math.sin(a*i/n)])), attrs);
      };
      if (view?.trace !== undefined) trace(ground, depth, view.trace, strong);
      const both = s.traces.every(Boolean);
      label(g, [160, 283], 'Look straight down at the paper', 13);
      const overlay = view?.overlay ?? Number(s.overlay);
      const sheetCenter = i => [between(83 + i * 154, 160, overlay), 343];
      if (overlay === 1) {
        svg(g, 'rect', {x: 106, y: 291, width: 108, height: 104, rx: 4, fill: paper, stroke: ink});
      } else for (const i of [0,1]) {
        const [x,y] = sheetCenter(i);
        svg(g, 'rect', {x: x-54, y: y-50, width: 108, height: 100, rx: 4, fill: paper, stroke: i === index(s) ? ink : 'var(--boundary)'});
      }
      s.traces.forEach((has, i) => {
        const style = i ? {stroke: blue, 'stroke-width': 2, ...dash} : {stroke: ink, 'stroke-width': 4};
        if (i === index(s) && view?.trace !== undefined) trace(sheetCenter(i), 1, view.trace, style);
        else if (has) rim(g, sheetCenter(i), radius, radius, style);
        if (overlay === 0) label(g, add(sheetCenter(i), [0, 61]), `Sheet ${i ? 'B' : 'A'}${has ? ': traced' : ': blank'}`, 14);
      });
      if (both && overlay === 1) label(g, [160, 403], 'Sheet A and sheet B match', 14);
    }, s => {
      const end = s.flipped ? 'B' : 'A', other = s.flipped ? 'A' : 'B';
      const base = s.lifted ? `Can lifted clear of the paper. End ${end} faces down; end ${other} faces up.` :
        `End ${end} touches sheet ${end}. End ${other} and the curved side are part of the whole can.`;
      const traces = s.traces.every(Boolean) ? (s.overlay ? 'Both circles lie exactly on top of each other.' : 'Both sheets have a trace. Compare them.') :
        `Sheet A: ${s.traces[0] ? 'traced' : 'blank'}. Sheet B: ${s.traces[1] ? 'traced' : 'blank'}.`;
      return [`${base} ${traces}`, 'Whole cylinder: 2 same-size circular faces and 1 curved side'];
    }, 'shapes', (a, b, t, view) => {
      const lift = view?.lift ?? Number(a.lifted), flip = view?.flip ?? index(a), overlay = view?.overlay ?? Number(a.overlay);
      if (lift !== Number(b.lifted) || flip !== index(b)) return {view: {
        lift: between(lift, Number(b.lifted), t), flip: between(flip, index(b), t),
      }};
      if (overlay !== Number(b.overlay)) return {view: {overlay: between(overlay, Number(b.overlay), t)}};
      const traced = Number(b.traces[index(b)]), from = view?.trace ?? Number(a.traces[index(b)]);
      if (from !== traced) return {view: {trace: between(from, traced, t)}};
      return null;
    });
    w.control('Trace touching rim', traced, {legal: traceable, name: s => `Trace end ${s.flipped ? 'B' : 'A'}`});
    w.control('Erase this trace', s => ({...s, traces: s.traces.map((has, i) => i === index(s) ? false : has)}),
      {legal: s => !s.overlay && s.traces[index(s)]});
    w.control('Lift', lifted, {name: s => s.lifted ? 'Lower' : 'Lift'});
    w.control('Flip', flipped, {legal: s => s.lifted, limit: 'Lift the can off the paper before flipping.'});
    w.control('Compare', s => ({...s, overlay: !s.overlay}), {legal: s => s.traces.every(Boolean),
      name: s => s.overlay ? 'Separate traces' : 'Compare traces', limit: 'Trace both ends before comparing the sheets.'});
    return w.mount();
  }

  function planeShapes(context) {
    const center = [160, 149];
    const poses = [ [[0,-60], [68,42], [-68,42]], [[0,-60], [60,0], [0,60], [-60,0]] ];
    const make = kind => ({kind, turn: 0, size: 1, steps: 0});
    const transformed = s => poses[s.kind].map(p => add(center, mul(rotate(p, rad(s.turn)), s.size)));
    const turnGrip = s => add(center, rotate([0, -104], rad(s.turn)));
    const turn = (s, d) => ({...s, turn: cycle(s.turn + d, 360)});
    const w = instrument(context, 274, make(0), (g, s) => {
      const original = transformed(make(s.kind));
      const pts = transformed(s);
      rim(g, center, 104, 104, {stroke: 'var(--boundary)', ...dash});
      path(g, original, {stroke: 'var(--muted)', ...dash}, true);
      original.forEach(p => rim(g, p, 5, 5, {stroke: 'var(--muted)'}));
      path(g, pts, {stroke: blue, 'stroke-width': 3}, true);
      line(g, pts[0], turnGrip(s), guide);
      pts.forEach((p, i) => {
        if (i === 0) rim(g, p, 10, 10, {stroke: blue, 'stroke-width': 2});
        rim(g, p, 3, 3, {fill: ink});
      });
      for (let i = 0; i < s.steps; i++) line(g, pts[i], pts[(i + 1) % pts.length], {stroke: blue, 'stroke-width': 6});
      if (s.steps) rim(g, pts[s.steps % pts.length], 6, 6, {fill: paper, stroke: blue, 'stroke-width': 3});
      const n = pts.length;
      if (s.kind) for (let i = 0; i < n; i++) gauge(g, pts[i], pts[(i+1)%n], pts[cycle(i-1,n)], 11);
    }, s => {
      const n = poses[s.kind].length;
      return [`${s.kind ? 'Square' : 'Pennant triangle'}, ${s.turn}° clockwise, ${s.size === 1 ? 'full size' : 'half size'}. ` +
        `${s.steps ? `Traced ${s.steps} ${s.steps === 1 ? 'side' : 'sides'}. ` : ''}` +
        `${s.kind ? 'All four sides match and all four corners stay square. ' : ''}${s.size === 1 ? '' : 'Each side is half as long as in the dashed outline.'}`,
      `${n} straight sides, ${n} corners, still closed`];
    }, 'shapes', (a, b, t) => a.kind === b.kind && (a.turn !== b.turn || a.size !== b.size) ? {state: {
      ...b, size: between(a.size, b.size, t), turn: a.turn + cycle(b.turn - a.turn + 180, 360) * t - 180 * t,
    }} : null);
    const shapes = w.choices('Choose a shape'), sizes = w.choices('Choose a size');
    w.control('Pennant triangle', s => s.kind ? make(0) : s, {pressed: s => !s.kind, parent: shapes});
    w.control('Square', s => s.kind ? s : make(1), {pressed: s => !!s.kind, parent: shapes});
    w.control('Turn left 15°', s => turn(s, -15));
    w.control('Turn right 15°', s => turn(s, 15));
    for (const [size, name] of [[1, 'Full size'], [.5, 'Half size']]) w.control(name, s => ({...s, size}), {pressed: s => s.size === size, parent: sizes});
    w.control('Trace next side', s => ({...s, steps: s.steps + 1}), {legal: s => s.steps < poses[s.kind].length});
    w.control('Undo last side', s => ({...s, steps: s.steps - 1}), {legal: s => s.steps > 0});
    w.handle('Sweep to turn the shape', '↻', turnGrip, (s, p, _, moved) => {
      const v = sub(p, center);
      const degrees = Math.round((angle(v) + Math.PI/2) / rad(15)) * 15;
      const next = moved && Math.abs(length(v) - 104) <= 34 ? {...s, turn: cycle(degrees, 360)} : null;
      return {preview: next, next, text: next ? `Turn to ${next.turn}° clockwise.` : 'Sweep around the outside ring.'};
    });
    return w.mount();
  }
  function shelfPositions(context) {
    const names = [['lid', 'can'], ['ball', 'block']];
    const slots = [['High', 'Middle', 'Low'], ['Near', 'Middle', 'Far']];
    const start = {mode: 0, pairs: [[0,2], [0,2]], subjects: [0,0]};
    // Height starts at the top; depth starts at the viewer below the slots.
    const pos = (s, i) => [115, 51 + (s.mode ? 2 - i : i) * 77];
    const active = s => s.subjects[s.mode];
    const pair = s => s.pairs[s.mode];
    const at = s => add(pos(s, pair(s)[active(s)]), [42,0]);
    const set = (s, p) => ({...s, pairs: s.pairs.map((pair, i) => i === s.mode ? p : pair)});
    const move = (s, slot) => set(s, pair(s).map((a,i) => i === active(s) ? slot : a));
    const sentence = (s, i) => {
      const side = pair(s)[i] < pair(s)[1-i] ? 0 : 1;
      const relation = [['above', 'below'], ['in front of', 'behind']][s.mode][side];
      return `The ${names[s.mode][i]} is ${relation} the ${names[s.mode][1-i]}.`;
    };
    const w = instrument(context, 295, start, (g, s, view) => {
      line(g, pos(s, 0), pos(s, 2), guide);
      for (let i = 0; i < 3; i++) {
        const p = pos(s, i), [,y] = p;
        label(g, [49,y], slots[s.mode][i]);
        rim(g, p, 15, 15, guide);
        line(g, [134,y], [170,y], gridInk);
      }
      const drawObject = (i, p, offset) => {
        const [x,y] = add(p,[83 + offset,0]);
        const id = names[s.mode][i];
        if (id === 'ball' || id === 'lid') rim(g,[x,y],id === 'ball' ? 19 : 25,id === 'ball' ? 19 : 8,{fill:soft});
        else {
          svg(g, 'rect', {x:x-19, y:y-16, width:38, height:32, fill:soft, stroke:ink, 'stroke-width':2});
          if (id === 'can') rim(g, [x,y-16], 19, 6, {fill:paper});
        }
        const selected = active(s) === i;
        label(g, [265,y], word(id));
        if (selected) {
          line(g, [236,y+13], [294,y+13], strong);
          line(g, [x-41,y], [x-24,y], guide);
        }
      };
      pair(s).forEach((slot,i) => drawObject(i, view?.objects?.[i] ?? (i === active(s) && view?.moving ? view.moving : pos(s, slot)),
        view?.offsets?.[i] ?? 0));
      if (s.mode) {
        line(g, [198,260], [198,231], strong);
        path(g, [[191,239],[198,231],[205,239]], strong);
        label(g,[198,273],'Viewer');
      } else label(g,[161,263],'Front of the shelf');
    }, s => [s.mode ? `View from above; the viewer stays in place. ${sentence(s,active(s))}` : `Front view. ${sentence(s,active(s))}`,
      sentence(s,1-active(s))]);
    const modes = w.choices('Choose a shelf view');
    w.control('Height: front view', s => ({...s, mode: 0}), {pressed: s => !s.mode, parent: modes});
    w.control('Depth: view from above', s => ({...s, mode: 1}), {pressed: s => !!s.mode, parent: modes});
    w.control('Switch subject', s => ({...s, subjects: s.subjects.map((a,i) => i === s.mode ? 1-a : a)}),
      {name: s => `Make the ${names[s.mode][1-active(s)]} the subject`});
    w.control('Swap slots', s => set(s, [...pair(s)].reverse()));
    slots[0].forEach((_, i) => w.control('Move to slot', s => move(s,i), {
      name: s => `Move ${names[s.mode][active(s)]} to ${slots[s.mode][i].toLowerCase()} slot`,
      legal: s => !pair(s).includes(i), limit: s => pair(s)[active(s)] === i ? 'Already in that slot.' : 'That slot is occupied. Use Swap slots to exchange both objects.'}));
    w.handle('Slide the underlined object to an open slot', '↕', at, (s, p, _, moved) => {
      const i = nearest(sub(p, [42,0]), [0,1,2].map(slot => pos(s, slot)), 31);
      const next = moved && i >= 0 && !pair(s).includes(i) ? move(s,i) : null;
      const occupied = pair(s)[1-active(s)];
      const moving = moved ? next ? pos(s, i) : [115, clamp(p[1], 51, 205)] : sub(at(s), [42,0]);
      // Do not draw the moving object on top of another in a blocked preview.
      return {moving: !near(moving,pos(s, occupied),45) ? moving : null, next,
        text: next ? `Move to the ${slots[s.mode][i].toLowerCase()} slot.` : i === occupied ? 'This slot is occupied.' : 'Slide to an open slot.',
        limit: i === occupied ? 'That slot is occupied. Use Swap slots to exchange both objects.' : 'Release at an open slot.'};
    }, {show: (s, r) => r.moving ? add(r.moving,[42,0]) : at(s)});
    return w.mount();
  }

  // Both paper activities use the same diagonal joint and boundary drawing.
  function joinPieces(context, composite) {
    const start = {diagonal: 0, square: 0, steps: 0};
    const side = composite ? 75 : 119, height = composite ? 75 : 87;
    const startA = composite ? [67,125] : [102,102];
    const across = [side,0], down = [0,height];
    const normal = unit([-height,side]);
    const gap = mul(normal, 64), shift = [72,0];
    const upper = slide => {
      const a = add(startA, mul(shift, slide));
      return [a, add(a,across), add(add(a,across),down), add(a,down)];
    };
    const spare = add(add(startA, shift), across);
    const lower = (diag, slide) => upper(slide).map(p => add(p,mul(gap,1-diag)));
    const squareHandle = slide => add(mid(upper(slide)[0],upper(slide)[1]), [0,-29]);
    const seamHandle = (diag, slide) => add(lower(diag,slide)[3], [side * .4, 23]);
    const paths = s => {
      const [a,b,c,d] = upper(s.square), [e,,f,h] = lower(s.diagonal,s.square);
      return s.square ? [[a,add(spare,across),add(add(spare,across),down),d]] : s.diagonal ? [[a,b,c,d]] : [[a,b,c],[e,f,h]];
    };
    const edges = s => paths(s).flatMap(ps => ps.map((p,i) => [p,ps[(i+1)%ps.length]]));
    const seams = (g,a,b) => line(g, a, b, {stroke: blue, 'stroke-width': 2.5, ...dash});
    const w = instrument(context, 293, start, (g, s, view) => {
      const diag = view?.diag ?? s.diagonal, slide = view?.slide ?? s.square;
      const [a,b,c,d] = upper(slide), [e,,f,h] = lower(diag,slide);
      const paint = (ps, fill, stroke = ink) => path(g, ps, {fill, stroke, 'stroke-width': 3}, true);
      if (composite) paint([spare, add(spare,across), add(add(spare,across),down), add(spare,down)], paper, slide === 1 ? 'none' : ink);
      if (diag === 1) {
        paint([a,b,c], soft, 'none'); paint([a,c,d], 'var(--rule)', 'none');
        paint(slide === 1 ? [a,add(spare,across),add(add(spare,across),down),d] : [a,b,c,d], 'none');
        seams(g,a,c);
        if (slide === 1) seams(g,b,c);
      } else { paint([a,b,c], soft); paint([e,f,h], 'var(--rule)'); }
      if (!view?.moving) edges(s).slice(0,s.steps).forEach(([p,q],i) => {
        line(g,p,q,{stroke: blue, 'stroke-width':6});
        const toward = unit(sub(q,p));
        path(g,[add(mid(p,q),rotate(mul(toward,-8),.7)),mid(p,q),add(mid(p,q),rotate(mul(toward,-8),-.7))], {stroke: paper});
        if (!i || (!s.diagonal && i===3)) rim(g,p,9,9,{stroke:blue,'stroke-width':3});
      });
      if (!composite) {
        const tags = [[a,'A',[-12,-17]],[b,'B',[12,-13]],[c,'C',[15,0]],[h,'D',[-13,0]]];
        if (diag < 1) tags.push([e,'A',[-14,0]],[f,'C',[13,16]]);
        tags.forEach(([p,name,offset]) => {rim(g,p,3,3,{fill:ink}); label(g,add(p,offset),name);});
      } else {
        label(g,[251,162],'Spare');
        if (diag < 1) {
          for (const p of [a,c,e,f]) rim(g,p,4,4,{fill:paper,stroke:blue});
        }
      }
      if (!s.square && !slide) {
        line(g, seamHandle(0,0), seamHandle(1,0), guide);
        line(g, add(h,[side*.4,0]), seamHandle(diag,slide), guide);
      }
      if (composite && diag === 1) {
        line(g, ...[0,1].map(squareHandle), guide);
        line(g, mid(a,b), squareHandle(slide), guide);
      }
    }, s => {
      const count = edges(s).length;
      const tracing = s.steps ? ` ${s.steps} of ${count} boundary sides traced${s.steps === count ? '; back at the start' : ''}.` : '';
      if (s.square) return [`The two squares make one rectangle. The diagonal and the upright join stay inside.${tracing}`, 'Rectangle: 2 square-widths by 1 square-width'];
      if (s.diagonal) return [composite ? `Two half-square triangles make one square. Slide it as one piece.${tracing}` :
        `Both copies of A meet and both copies of C meet. AC is a seam, not an outside side.${tracing}`,
      composite ? 'Two half-squares = one square' : 'Outside path: A → B → C → D → A'];
      return [`The pieces are apart. The two long sloping edges are both on the outside.${tracing}`,
        composite ? '2 matching triangles and 1 spare square' : 'Outside paths: A → B → C → A and A → C → D → A'];
    }, 'shapes', (a, b, t, view) => {
      const diag = view?.diag ?? a.diagonal, slide = view?.slide ?? a.square;
      return diag !== b.diagonal || slide !== b.square ? {view: {moving: true,
        diag: between(diag, b.diagonal, t), slide: between(slide, b.square, t),
      }} : null;
    });
    const d = (s, diagonal) => ({...s, diagonal, steps:0});
    const j = (s, square) => ({...s, square, steps:0});
    w.control(composite ? 'Join triangles' : 'Join the matching edges', s => d(s,1), {legal: s => !s.diagonal});
    if (composite) {
      w.control('Join squares', s => j(s,1), {legal: s => !!s.diagonal && !s.square, limit: s => s.square ? 'The squares already share a full side.' : 'Join the triangles into a square first.'});
      w.control('Separate squares', s => j(s,0), {legal: s => !!s.square, limit: 'The two squares are not joined.'});
    }
    w.control(composite ? 'Open triangle seam' : 'Separate triangles', s => d(s,0), {legal: s => !!s.diagonal && !s.square,
      limit: s => s.square ? 'Separate the squares before opening the diagonal.' : 'The triangles are already apart.'});
    w.control('Trace next outside side', s => ({...s, steps:s.steps + 1}), {legal: s => s.steps < edges(s).length});
    w.control('Undo last traced side', s => ({...s, steps:s.steps - 1}), {legal: s => s.steps > 0});
    // Only perpendicular motion is used: both copies of AC align together at the joined stop.
    w.handle('Slide a triangle to match or separate both ends of the diagonal', '↗', s => seamHandle(s.diagonal,0), (s,p,_,moved) => {
      const ratio = clamp(dot(sub(p,seamHandle(1,0)),gap) / dot(gap,gap),0,1);
      const dest = 1-s.diagonal;
      return {moving: moved, diag: moved ? 1-ratio : s.diagonal, next: moved && near(p,seamHandle(dest,0),23) ? d(s,dest) : null,
        text: dest ? 'Slide until both ends of the diagonal match.' : 'Slide apart to uncover both sloping sides.'};
    }, {legal: s => !s.square, show:(s,r) => seamHandle(r.diag,0)});
    if (composite) w.handle('Slide the built square as one piece', '↔', s => squareHandle(s.square), (s,p,_,moved) => {
      const slide = clamp((p[0]-squareHandle(0)[0])/shift[0],0,1);
      const dest = 1-s.square;
      return {moving:moved, slide:moved ? slide : s.square, next: moved && near(p,squareHandle(dest),23) ? j(s,dest) : null,
        text: dest ? 'Slide the whole built square until the upright sides match.' : 'Slide the built square away without opening its diagonal.'};
    }, {legal: s => !!s.diagonal, show:(s,r) => squareHandle(r.slide)});
    return w.mount();
  }

  function gauge(g, vertex, first, other, size, options = {}) {
    const initial = unit(sub(first,vertex));
    const direction = Math.sign(cross(initial,sub(other,vertex))) || 1;
    const perpendicular = rotate(initial, direction * Math.PI/2);
    const a = mul(initial,size), b = mul(perpendicular,size);
    if (options.wedge) path(g,[vertex,add(vertex,a),add(vertex,add(a,b)),add(vertex,b)],{fill:soft,stroke:'none'},true);
    path(g,[add(vertex,a),vertex,add(vertex,b)],{...guide,'stroke-width':3});
    path(g,[add(vertex,mul(a,.22)),add(vertex,mul(add(a,b),.22)),add(vertex,mul(b,.22))],{stroke:blue,'stroke-width':1.4});
    return [initial,perpendicular];
  }
  const outlines = {
    B: {points:[[0,-2],[2,0],[0,2],[-2,0]], turn:45, step:22, n:3, initial:0,
      names:'Quadrilateral, rectangle, rhombus and square', spans:'Each side crosses a 2-by-2 grid square diagonally.'},
    C: {points:[[-3,0],[0,-1],[3,0],[0,1]], turn:45, step:22, n:3, initial:2,
      names:'Quadrilateral and rhombus; not a rectangle or square', spans:'Each side goes 3 across and 1 up or down on the grid.'},
    A: {points:[[0,0],[4,-3],[-3,-4]], turn:90, step:18, n:5, initial:0,
      names:'Right triangle; no parallel side pair', spans:'From V1: 4 right and 3 up; 3 left and 4 up.'},
  };
  function angleKind(a,b) {
    const product = dot(a,b);
    return Math.abs(product) < 1e-8 ? 'right' : product > 0 ? 'acute' : 'obtuse';
  }
  function rigidOutline(context, key) {
    const rule = outlines[key], n = rule.points.length;
    const start = {turned:false, vertex:rule.initial, first:1, copy:0};
    // Keep both touch targets beyond the vertex names, even after a turn.
    const center = [160, 213];
    const orientation = s => s.turned ? -rad(rule.turn) : 0;
    const points = s => rule.points.map(p => add(center,rotate(mul(p,rule.step),orientation(s))));
    const arc = a => add(center,rotate([126,-126],a));
    const turnKnob = s => arc(orientation(s));
    const id = i => `V${i+1}`;
    const pick = (s, i, sign = 1) => ({...s,vertex:i,first:sign});
    const turn = s => ({...s,turned:!s.turned});
    const sideID = s => `${id(s.vertex)}–${id(cycle(s.vertex+s.first,n))}`;
    const gaugeGrip = (pts, i) => {
      const centroid = mul(pts.reduce(add,[0,0]),1/n);
      const [dx, dy] = unit(sub(pts[i], centroid));
      // The tab stays square. Give it the same clearance from the name
      // along its nearest edge when the corner lies on a diagonal.
      const reach = 20 + 41 / Math.max(Math.abs(dx), Math.abs(dy));
      return [clamp(pts[i][0] + dx * reach, 32, 288), pts[i][1] + dy * reach];
    };
    const w = instrument(context, key === 'C' ? 500 : 371, start, (g,s,preview) => {
      const a = preview?.orientation ?? orientation(s);
      const pts = rule.points.map(p => add(center,rotate(mul(p,rule.step),a)));
      grid(g,center,rule.step,rule.n,a);
      const arcPoints = Array.from({length:13},(_,i) => arc(-rad(rule.turn)*i/12));
      path(g,arcPoints,guide);
      line(g, mix(center,arc(a),.76), arc(a), guide);
      rim(g,arcPoints[0],5,5,{fill:paper}); rim(g,arcPoints[12],5,5,{fill:paper});
      const selected = s.vertex;
      const v = pts[selected], b = pts[cycle(selected+s.first,n)], c = pts[cycle(selected-s.first,n)];
      if (key === 'C') {
        // V1–V2 crosses three grid intervals across and one up.
        path(g, [pts[0], center, pts[1]], {stroke:blue, ...dash});
      }
      path(g,pts,{stroke:ink,'stroke-width':2.8},true);
      if (key !== 'A') {
        pts.forEach((p,i) => {
          const q = pts[(i+1)%n];
          const normal = mul(rotate(unit(sub(q,p)),Math.PI/2),6);
          line(g,sub(mid(p,q),normal),add(mid(p,q),normal),{stroke:ink,'stroke-width':2.5});
        });
      }
      if (s.copy && key !== 'A') {
        // Carry the full length of side V1–V2 to the selected comparison side.
        const i = s.copy-1, p = pts[i], q = pts[(i+1)%n], end = add(p,mul(unit(sub(q,p)),length(sub(pts[1],pts[0]))));
        line(g,p,end,{stroke:blue,'stroke-width':5,...dash});
        rim(g,p,7,7,{stroke:blue}); rim(g,end,7,7,{stroke:blue});
      }
      // Draw the first arm on its actual side and the perpendicular arm beyond
      // a match; a non-matching side remains visible between the guide arms.
      line(g,v,b,{stroke:blue,'stroke-width':3});
      const tip = preview?.tip ?? v;
      gauge(g,tip,add(tip,sub(b,v)),add(tip,sub(c,v)),key === 'A' ? 45 : 34);
      if (!preview?.aim) line(g,v,gaugeGrip(pts,selected),guide);
      const centroid = mul(pts.reduce(add,[0,0]),1/n);
      pts.forEach((p,i) => {
        if (i === 0) rim(g,p,8,8,{stroke:ink});
        rim(g,p,4,4,{fill:i === selected ? blue : ink});
        const offset = mul(unit(sub(p,centroid)), 20);
        label(g,add(p,offset),id(i),13).setAttribute('class','representation-clear-label');
        if (preview?.aim && near(preview.aim,p,21)) rim(g,p,13,13,guide);
      });
      if (key === 'A') label(g,[160,349],s.turned ? 'V1 → V2: 3 left, 4 up' : 'V1 → V2: 4 right, 3 up',14);
      if (key === 'C') {
        const base = [158,431];
        const va = add(base,mul(unit(sub(b,v)),61)), vb = add(base,mul(unit(sub(c,v)),61));
        label(g,[160,353],`${id(selected)} close-up · dashed paper corner`,14);
        gauge(g,base,va,vb,57);
        path(g,[va,base,vb],{stroke:ink,'stroke-width':3.2});
        rim(g,base,4,4,{fill:blue});
      }
    }, s => {
      const V = rule.points[s.vertex], U = rule.points[cycle(s.vertex+s.first,n)], W = rule.points[cycle(s.vertex-s.first,n)];
      const result = angleKind(sub(U,V),sub(W,V));
      const fit = result === 'right' ? 'Both paper edges line up: right angle.' : result === 'acute' ?
        'The other side is inside the paper corner with room to spare: acute angle.' : 'The other side opens past the paper corner: obtuse angle.';
      const copy = s.copy ? ` A copy of V1–V2 matches both ends of ${id(s.copy-1)}–${id(s.copy%n)}.` : '';
      return [`${key === 'A' ? 'Triangle' : 'Outline'} ${key} ${s.turned ? `turned ${rule.turn}° left` : 'in its starting pose'}. ` +
        `Tip at ${id(s.vertex)}, first arm along ${sideID(s)}. ${fit}${copy} ${key === 'A' && s.turned ? 'From V1: 3 left and 4 up; 4 left and 3 down.' : rule.spans}`,rule.names];
    }, 'shapes', (a, b, t, view) => {
      const angle = view?.orientation ?? orientation(a);
      if (angle !== orientation(b)) return {view: {orientation: between(angle, orientation(b), t)}};
      const pts = points(b), from = view?.tip ?? pts[a.vertex];
      if (!near(from, pts[b.vertex], .01)) return {view: {tip: mix(from, pts[b.vertex], t)}};
      return null;
    });
    w.control(`Turn left ${rule.turn}°`,turn,{legal:s=>!s.turned});
    w.control('Turn back to start',turn,{legal:s=>s.turned});
    const corners = w.choices('Choose a corner to test');
    rule.points.forEach((_,i) => w.control(`Test corner ${id(i)}`,s=>s.vertex === i ? s : pick(s,i),
      {pressed:s=>s.vertex===i, parent:corners}));
    w.control('Use the other side first',s=>pick(s,s.vertex,-s.first),{name:s=>`Align first arm with ${id(s.vertex)}–${id(cycle(s.vertex-s.first,n))}`});
    if (key !== 'A') w.control('Match a side copy',s=>({...s,copy:(s.copy||1)%n+1}),{name:s=>s.copy ? 'Match copy to next side' : 'Match a copy of V1–V2 to V2–V3'});
    w.handle('Sweep to turn the outline and grid together', '↶', turnKnob, (s,p,_,moved) => {
      const dest = turn(s), a = clamp(wrap(angle(sub(p,center)) + Math.PI/4), -rad(rule.turn), 0);
      return {orientation: moved ? a : orientation(s), next:moved && near(p,turnKnob(dest),25) ? dest : null,
        text:s.turned ? 'Turn the grid back; the gauge stays attached.' : 'Turn the grid and the fitted gauge together.'};
    }, {show:(s,r)=>arc(r.orientation ?? orientation(s))});
    w.handle('Drag the paper corner to any marked vertex', '∟', s => gaugeGrip(points(s),s.vertex), (s,p,_,moved) => {
      const pts = points(s), atVertex = nearest(p,pts,23);
      const i = atVertex >= 0 ? atVertex : nearest(p,pts.map((_,i)=>gaugeGrip(pts,i)),23);
      const sign = i === s.vertex ? s.first : 1;
      const next = moved && i >= 0 ? pick(s,i,sign) : null;
      const cursor = next ? gaugeGrip(pts,i) : [clamp(p[0],24,296),clamp(p[1],24,322)];
      return {preview:next,next,aim:moved ? p : null,
        tip: moved && !next ? sub(cursor,sub(gaugeGrip(pts,s.vertex),pts[s.vertex])) : undefined,
        cursor: moved ? cursor : gaugeGrip(pts,s.vertex),
        text:next ? `Align one paper edge to a side at ${id(i)}.` : 'Move the paper corner onto a labeled vertex.'};
    },{show:(_,r)=>r.cursor});
    return w.mount();
  }

  function nearMiss(context) {
    const origin = [157,197], step = 23;
    const project = p => add(origin,mul(p,step));
    const fixed = project([4,-3]), expected = project([-3,-4]);
    const actual = raise => project([-3,-4-raise]);
    const at = raise => add(actual(raise),[-37,0]);
    const w = instrument(context, 265, {raise:0}, (g,s,r) => {
      const p = actual(r?.raise ?? s.raise);
      for (let i = -4; i <= 5; i++) line(g,project([i,-6]),project([i,1]),gridInk);
      for (let i = -6; i <= 1; i++) line(g,project([-4,i]),project([5,i]),gridInk);
      path(g,[origin,fixed,p],{stroke:ink,'stroke-width':3},true);
      gauge(g,origin,fixed,expected,114);
      line(g,origin,expected,guide);
      rim(g,expected,6,6,{stroke:blue,...dash});
      line(g,actual(0),actual(1),{stroke:blue,'stroke-width':3,...dash});
      line(g,at(0),at(1),guide);
      line(g,at(r?.raise ?? s.raise),p,guide);
      rim(g,p,4,4,{fill:ink}); rim(g,origin,4,4,{fill:ink});
      label(g,[160,240],'Dashed: exact quarter turn',14);
    }, s => [s.raise ? 'The left endpoint is three left and five up. The second side now lies inside the paper corner; the bottom angle is acute. All three angles are acute.' :
      'The left endpoint is three left and four up. Both sides at the bottom line up with the fixed paper corner; the other two angles are acute.',
      s.raise ? 'Triangle B: no perpendicular sides and no parallel side pair' : 'Triangle A: one perpendicular side pair and no parallel side pair'],
    'shapes', (a,b,t,view) => (view?.raise ?? a.raise) !== b.raise ? {view:{raise:between(view?.raise ?? a.raise,b.raise,t)}} : null);
    w.control('Raise one grid step',()=>({raise:1}),{legal:s=>!s.raise,limit:'The endpoint is already at the upper stop.'});
    w.control('Lower one grid step',()=>({raise:0}),{legal:s=>!!s.raise,limit:'The endpoint is already at the lower stop.'});
    w.handle('Slide the left endpoint up or down by one grid step','↕',s=>at(s.raise),(s,p,_,moved)=>{
      const raise = clamp((at(0)[1]-p[1])/step,0,1), dest = 1-s.raise;
      return {raise:moved ? raise : s.raise,next:moved && near(p,at(dest),12) ? {raise:dest} : null,
        text:dest ? 'Raise the endpoint without turning the fixed side.' : 'Return to the exact quarter-turn endpoint.'};
    },{show:(s,r)=>at(r.raise ?? s.raise)});
    return w.mount();
  }

  const spec = (title,instruction,setup) => ({title,instruction,setup});
  const outline = (key,title) => spec(title,
    'Does the dashed paper corner fit every vertex? Choose a corner or move the ∟ handle. Turn the whole grid to see what stays the same.',
    context=>rigidOutline(context,key));
  return {
    'close-and-trace-polygon':spec('Close and trace an outline','How many sides bring you back to A? Choose an outline, then trace one side at a time.',tracePolygon),
    'fold-six-square-faces':spec('Fold six square faces','Which faces will meet when the net folds? Fold one named face at a time. On the closed cube, look at the opposite faces.',foldCube),
    'trace-a-solid-face':spec('Trace the two ends of a can','What shape does each end of the can leave on paper? Trace the touching rim, lift the can, then flip and lower it to trace the other end.',traceCylinder),
    'turn-and-resize-plane-shapes':spec('Turn or resize a flat shape','Do the number of sides and corners change? Turn the marked vertex or choose a new size. Compare with the dashed original.',planeShapes),
    'shelf-reference-positions':spec('Move a shelf object and tell where it is','What changes if you name the other object first? Choose a view, then slide the underlined object to an open slot or swap both objects.',shelfPositions),
    'join-triangle-edges':spec('Join two whole edges','Which edge stops being part of the outside? Slide the triangle until both A’s and both C’s meet, or use Join. Trace the outside before and after.',context=>joinPieces(context,false)),
    'compose-a-shape-then-reuse-it':spec('Build a square, then use it as one piece','Can two triangles become one piece of a larger rectangle? Join the triangles, then move the built square to meet the spare square.',context=>joinPieces(context,true)),
    'rotate-and-test-a-rigid-outline-turn-square-b':outline('B','Turn square B and test its corners'),
    'rotate-and-test-a-rigid-outline-check-outline-c':outline('C','Test the long, low outline C'),
    'rotate-and-test-a-rigid-outline-triangle-a':outline('A','Turn triangle A and fit a paper corner'),
    'move-the-near-miss-endpoint':spec('Raise one endpoint','Slide the left grip one grid step up or down. Keep the dashed paper corner fixed and compare the two sides.',nearMiss),
  };
}
