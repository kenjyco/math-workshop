const ink = 'var(--ink)';
const accent = 'var(--action-ink)';
const first = 34, last = 286;
const scale = (lo, hi) => n => first + (last - first) * (n - lo) / (hi - lo);
const signed = n => n < 0 ? `−${-n}` : `+${n}`;

export function specifications(ui) {
  const {diagram, svg, svgLabel, element, grip, button, interrupt, clamp} = ui;
  const limit = (node, unavailable) => node.setAttribute('aria-disabled',String(Boolean(unavailable)));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function handle(view, name, width = 48, height = 48) {
    const node = element(view.frame,'span');
    node.setAttribute('aria-hidden','true'); node.dataset.handle = name;
    Object.assign(node.style,{position:'absolute',left:'var(--grip-x)',top:'var(--grip-y)',
      transform:'translate(-50%, -50%)',minWidth:'48px',minHeight:'48px',
      width: width === 48 ? '48px' : `${width/3.2}%`,height:`${height}px`});
    return node;
  }
  function motion(node, path, final, duration = 320, translatedGroup = false) {
    node.getAnimations().forEach(a => a.cancel());
    const offset = ([x,y]) => `translate(${x-(translatedGroup ? 0 : final[0])}px,${y-(translatedGroup ? 0 : final[1])}px)`;
    if (!reduced()) {
      node.animate(path.map(point => ({transform:offset(point)})),{duration,easing:'ease-in-out'});
    }
  }
  const line = (parent, x1, y1, x2, y2, attrs = {}) => svg(parent, 'line', {
    x1, y1, x2, y2, stroke: ink, 'stroke-width': 2, ...attrs,
  });
  const group = (parent, part) => svg(parent, 'g', {'data-part': part});
  const text = (parent, x, y, value, small = false) => {
    const node = svgLabel(parent, x, y, String(value));
    if (small) node.style.fontSize = '14px';
    return node;
  };
  const dot = (parent, x, y, r = 4, hollow = false) => svg(parent, 'circle', {
    cx: x, cy: y, r, fill: hollow ? 'var(--surface)' : accent, stroke: ink, 'stroke-width': 2,
  });
  function axis(parent, lo, hi, x, y, labels, attrs) {
    line(parent, x(lo), y, x(hi), y, attrs);
    for (let n = lo; n <= hi; n++) {
      const marked = labels.includes(n);
      line(parent, x(n), y - (marked ? 7 : 4), x(n), y + (marked ? 7 : 4), attrs);
      if (marked) text(parent, x(n), y + 23, n, true);
    }
  }
  function arrow(parent, a, b, y, bend) {
    const dir = Math.sign(b - a);
    svg(parent, 'path', {d: `M ${a} ${y} Q ${(a + b) / 2} ${y + bend} ${b} ${y}`,
      fill: 'none', stroke: accent, 'stroke-width': 2});
    svg(parent, 'path', {d: `M ${b - dir * 7} ${y - Math.sign(bend) * 1} L ${b} ${y} L ${b - dir * 3} ${y + Math.sign(bend) * 6}`,
      fill: 'none', stroke: accent, 'stroke-width': 2});
  }
  function rect(parent, x, y, width, height, striped = false) {
    return svg(parent, 'rect', {x, y, width, height, fill: striped ? 'var(--surface)' : 'var(--soft)',
      stroke: ink, 'stroke-width': 1.5, 'stroke-dasharray': striped ? '4 2' : 'none'});
  }
  function bracket(parent, a, b, y, label) {
    line(parent, a, y, b, y, {stroke: accent});
    for (const x of new Set([a, b])) line(parent, x, y - 4, x, y + 4, {stroke: accent});
    text(parent, clamp((a + b) / 2, 56, 264), y + 18, label, true);
  }
  function control(parts, name, label, action) {
    const node = button(parts.actions, name, label);
    node.addEventListener('click', () => { if (node.getAttribute('aria-disabled') !== 'true') action(); });
    return node;
  }
  function announce(parts, prefix = '') {
    parts.status.textContent = `${prefix ? `${prefix} ` : ''}${parts.current.textContent} ${parts.equation.textContent}`;
  }
  function mark(view, tab, marker, x, y) {
    marker.getAnimations().forEach(a => a.cancel());
    ui.setAttributes(marker,{cx:x,cy:y});
    if (tab) view.place(tab,x,y);
  }
  // Use the original grip offset, so pressing an edge of a tab doesn't change the snap.
  function pull(parts, view, tab, read, draw, restore, commit) {
    grip(tab, event => view.point(event), [view.frame], {
      preview(origin, event, moved) {
        if (!moved) return;
        const text = draw(read(view.point(event), origin));
        parts.describePreview(text);
      },
      clear() {
        restore();
        parts.describePreview('');
      },
      finish(origin, event, moved) {
        if (!moved) return false;
        commit(read(view.point(event), origin));
        return false; // The grip has no native tap action. Use the named controls.
      },
    });
  }
  function snapped(p, origin, n, lo, hi, x, top, bottom) {
    const unit = x(lo + 1) - x(lo);
    const candidate = Math.round(n + (p.x - origin.x) / unit);
    return candidate >= lo && candidate <= hi && p.y >= top && p.y <= bottom ? candidate : null;
  }

  function walk(parts, ruler) {
    const unit = ruler ? ' cm' : '';
    const lo = ruler ? 0 : 8;
    const x = scale(lo, 13), y = 51;
    const view = diagram(parts.scene,'interval-walk',125);
    const fixed = group(view.art, 'ruler'), drawn = group(view.art, 'walked-intervals');
    axis(fixed, lo, 13, x, y, ruler ? [0, 2, 4, 6, 8, 9, 10, 11, 12, 13] : [8, 9, 10, 11, 12, 13]);
    text(fixed,130,y+60,ruler ? 'Each gap = 1 cm' : 'Each gap = one move');
    const tab = handle(view,'interval-point');
    const marker = dot(view.art,x(8),y,7);
    marker.dataset.point = 'position';
    let steps = 0;
    const position = s => s <= 5 ? 8 + s : 18 - s;
    function paint(s) {
      drawn.replaceChildren();
      for (let i = 0; i < Math.min(s, 5); i++) arrow(drawn,x(8+i),x(9+i),y-15,-26);
      for (let i = 0; i < s - 5; i++) arrow(drawn,x(13-i),x(12-i),y+31,26);
      dot(drawn, x(s < 5 ? 13 : 8), y, 6, true);
      mark(view,tab,marker,x(position(s)),y);
      tab.hidden = steps === 10;
    }
    const quantity = n => `${n}${unit}`;
    function meaning(s) {
      const run = s > 5 ? s - 5 : s;
      const distance = `${quantity(run)}${ruler ? '' : run === 1 ? ' move' : ' moves'}`;
      const change = ruler && run > 0 ? ` Change in position: ${signed(s > 5 ? -run : run)} cm.` : '';
      return `Position: ${quantity(position(s))}${ruler ? ' from zero' : ''}. ${s > 5 ? 'Back' : 'Forward'} distance: ${distance}.${change}`;
    }
    function render() {
      paint(steps);
      advance.textContent = steps === 10 ? 'Back at the start' : `${steps < 5 ? 'Step right' : 'Step left'} to ${quantity(position(steps+1))}`;
      limit(advance,steps === 10); limit(undo,steps === 0);
      parts.setResetAvailable(steps > 0);
      const next = steps === 5 ? ' Now go left from 13.' : steps === 10 ? ' Back at 8.' : '';
      parts.current.textContent = meaning(steps) + next;
      const gap = ruler ? '13 cm − 8 cm = 5 cm between the ends' : '13 − 8 = 5 (the missing part)';
      parts.equation.textContent = steps <= 5
        ? `${quantity(8)} + ${quantity(steps)} = ${quantity(position(steps))}${steps === 5 ? `. ${gap}.` : ''}`
        : `${quantity(13)} − ${quantity(steps - 5)} = ${quantity(position(steps))}. ${quantity(8)} + ${quantity(5)} = ${quantity(13)}. ${gap}.`;
    }
    function change(s, prefix) {
      interrupt(view.frame);
      const before = x(position(steps)), after = x(position(s));
      steps = s;
      render();
      if (!prefix && before !== after) motion(marker,[[before,y],[after,y]],[after,y]);
      announce(parts, prefix);
    }
    const advance = control(parts, 'walk-step', '', () => {
      if (steps < 10) change(steps + 1);
      else announce(parts, 'You are already back at the start. Undo a step or reset.');
    });
    const undo = control(parts, 'walk-undo', 'Undo one move', () => {
      if (steps > 0) change(steps - 1);
      else announce(parts, 'No moves to undo.');
    });
    pull(parts, view, tab, (p, origin) => {
      const n = snapped(p,origin,position(steps),8,13,x,y-35,y+37);
      return n === null || steps === 10 ? null : steps < 5 && n > position(steps) ? n - 8
        : steps >= 5 && n < position(steps) ? 18 - n : null;
    }, s => {
      if (s === null) { paint(steps); return steps === 10 ? 'Back at the start; undo or reset.' : 'Stay on the route and follow its direction.'; }
      paint(s);
      return meaning(s);
    }, () => paint(steps), s => { if (s !== null) change(s); });
    render();
    return () => change(0, 'Reset.');
  }

  function jumps(parts) {
    const view = diagram(parts.scene,'open-jumps',269);
    const fixed = group(view.art, 'jump-lanes'), drawn = group(view.art, 'jump-arcs');
    const marker = dot(view.art,first,82,7);
    marker.dataset.point = 'landing';
    const lanes = [
      {marks:[46,50,73],points:[first,134,last],y:82,amounts:[4,23]},
      {marks:[73,53,46],points:[last,188,first],y:205,amounts:[-20,-7]},
    ];
    const route = [46, 50, 73, 53, 46];
    let steps = 0;
    const activeLane = s => lanes[Number(s >= 2)];
    function index(s) { return s < 2 ? s : s - 2; }
    text(fixed, 160, 18, 'Not to scale: read the jump labels.');
    for (const {points, y, marks} of lanes) {
      line(fixed, first, y, last, y, {'stroke-dasharray': '3 5'});
      points.forEach((p, i) => {
        dot(fixed, p, y, 5, true);
        text(fixed, p, y + 24, marks[i]);
      });
    }
    const position = s => s === 2 ? [last,lanes[0].y] : [activeLane(s).points[index(s)],activeLane(s).y];
    function paint(s) {
      drawn.replaceChildren();
      for (const [j, {points, y, amounts}] of lanes.entries()) {
        const spent = clamp(s - j * 2, 0, 2);
        if (spent < 2) text(drawn, 85, y + 48, j === 0 ? 'Still to add:' : 'Still to remove:', true);
        amounts.forEach((amount, i) => {
          if (i < spent) {
            arrow(drawn, points[i], points[i + 1], y - 3, -48);
            text(drawn, (points[i] + points[i + 1]) / 2, y - 33, signed(amount));
          } else {
            const cx = 167 + i * 54;
            rect(drawn, cx - 22, y + 32, 44, 22, j === 1);
            text(drawn, cx, y + 48, signed(amount), true);
          }
        });
      }
      const {points, y} = activeLane(s);
      if (s < 4) dot(drawn,points[index(s)+1],y,7,true);
      if (s === 2) text(drawn,190,164,'Return starts at 73 below',true);
      mark(view,null,marker,...position(s));
      view.art.append(marker);
    }
    const nextAmount = s => activeLane(s).amounts[index(s)];
    function meaning(s) {
      const where = `Position: ${route[s]}.`;
      if (s < 2) return `${where} ${s === 0 ? 27 : 23} left to add from the 27.`;
      if (s === 2) return `${where} All 27 added. Take away 27 in a different split: 20, then 7.`;
      return `${where} ${s === 3 ? '20 removed; 7 left to remove.' : 'All 27 removed; back at the start.'}`;
    }
    const equations = ['27 = 4 + 23', '46 + 4 = 50', '50 + 23 = 73; 4 + 23 = 27',
      '73 − 20 = 53; 20 + 7 = 27', '53 − 7 = 46; +27 − 27 = 0'];
    function render() {
      paint(steps);
      next.textContent = steps < 4 ? `Jump ${signed(nextAmount(steps))} to ${route[steps + 1]}` : 'Back at 46';
      limit(next,steps === 4); limit(undo,steps === 0);
      parts.setResetAvailable(steps > 0);
      parts.current.textContent = meaning(steps);
      parts.equation.textContent = equations[steps];
    }
    function change(s, prefix) {
      interrupt(view.frame);
      const from = steps, index = Math.min(s,from);
      steps = s;
      render();
      if (!prefix) {
        const lane = index < 2 ? lanes[0] : lanes[1], i = index % 2;
        const start = lane.points[i], end = lane.points[i+1], y = lane.y;
        const path = Array.from({length:9},(_,j) => {
          const t = j/8;
          return [start+(end-start)*t,y-96*t*(1-t)];
        });
        if (index === 2) path.unshift(position(2));
        motion(marker,s > from ? path : path.reverse(),position(s),index === 2 ? 530 : 390);
      }
      announce(parts, prefix);
    }
    const next = control(parts, 'jump-next', '', () => {
      if (steps < 4) change(steps + 1);
      else announce(parts, 'Both lanes are complete. Undo a jump or reset.');
    });
    const undo = control(parts, 'jump-undo', 'Undo one jump', () => change(steps - 1));
    render();
    return () => change(0, 'Reset.');
  }

  function join(parts) {
    const view = diagram(parts.scene, 'binding-strips', 320);
    const x = scale(0, 13), unit = x(1) - x(0);
    const joinedY = 135, fiveY = 213, liftY = 52;
    const fixed = group(view.art, 'binding-scale'), drawn = group(view.art, 'binding-pieces');
    const tabs = [handle(view,'8-cm-strip',8*unit),handle(view,'5-cm-strip',5*unit)];
    for (const [start, n, y] of [[0, 8, liftY], [0, 5, fiveY]]) {
      const target = rect(fixed, x(start), y - 13, unit * n, 26, true);
      target.setAttribute('fill', 'none');
    }
    for (const [start, n] of [[0, 8], [8, 5]]) rect(fixed, x(start), joinedY - 13, unit * n, 26, true);
    text(fixed, 246, liftY + 5, 'Lift 8 cm here', true);
    text(fixed, 203, fiveY + 5, 'Park 5 cm here', true);
    text(fixed, x(8), joinedY - 22, 'Seam', true);
    axis(fixed, 0, 13, x, 269, [0, 2, 4, 6, 8, 10, 13]);
    text(fixed, 160, 311, 'Each gap = 1 cm');
    let state = 'detached';
    const spots = {
      detached: [[0, joinedY], [0, fiveY]], joined: [[0, joinedY], [8, joinedY]], lifted: [[0, liftY], [8, joinedY]],
    };
    const pieces = [8,5].map((n,i) => {
      const piece = group(drawn,i === 0 ? 'eight-cm' : 'five-cm');
      rect(piece,0,-13,unit*n,26,i === 1);
      for (let k = 1; k < n; k++) line(piece,k*unit,8,k*unit,13,{'stroke-width':1});
      text(piece,n*unit/2,4,`${n} cm`);
      return piece;
    });
    function paint(s, moving = -1, ghost) {
      spots[s].forEach(([start, y], i) => {
        if (moving === i) [start, y] = ghost;
        const n = i === 0 ? 8 : 5;
        pieces[i].getAnimations().forEach(a => a.cancel());
        pieces[i].setAttribute('transform',`translate(${x(start)} ${y})`);
        view.place(tabs[i],x(start+n/2),y);
      });
      tabs[0].hidden = s === 'detached';
      tabs[1].hidden = s === 'lifted';
    }
    function render() {
      paint(state);
      limit(attach,state === 'lifted'); limit(lift,state === 'detached');
      parts.setResetAvailable(state !== 'detached');
      attach.textContent = state === 'joined' ? 'Detach the 5 cm piece' : 'Join the 5 cm piece at 8 cm';
      lift.textContent = state === 'lifted' ? 'Put back the 8 cm piece' : 'Lift off the 8 cm piece';
      parts.current.textContent = state === 'detached' ? 'The 8 cm piece starts at zero. The separate 5 cm piece is on the same scale.'
        : state === 'joined' ? 'The pieces touch at 8 cm, with no gap or overlap. The whole strip runs from 0 to 13 cm.'
          : 'The 8 cm piece is lifted. The remaining piece still runs from 8 to 13 cm. Its length is 5 cm.';
      parts.equation.textContent = state === 'detached' ? 'Two separate lengths: 8 cm and 5 cm.' : state === 'joined'
        ? '8 cm + 5 cm = 13 cm' : '13 cm − 8 cm = 5 cm';
    }
    function change(s, prefix) {
      interrupt(view.frame);
      const inverse = view.art.getScreenCTM().inverse();
      const before = pieces.map(piece => inverse.multiply(piece.getScreenCTM()));
      state = s;
      render();
      if (!prefix) spots[s].forEach(([start,y],i) => {
        const {e,f} = before[i], final = [x(start),y];
        if (Math.abs(e-final[0])+Math.abs(f-y) > .1) motion(pieces[i],[[e,f],final],final,320,true);
      });
      announce(parts, prefix);
    }
    const next = i => i === 0 ? (state === 'joined' ? 'lifted' : state === 'lifted' ? 'joined' : null)
      : (state === 'joined' ? 'detached' : state === 'detached' ? 'joined' : null);
    function buttonMove(i, limit) {
      const s = next(i);
      if (s) change(s);
      else announce(parts, limit);
    }
    const attach = control(parts, 'binding-join', '', () => buttonMove(1, 'Put the 8 cm piece back first.'));
    const lift = control(parts, 'binding-lift', '', () => buttonMove(0, 'Join both pieces first.'));
    tabs.forEach((tab, i) => pull(parts, view, tab, (p, origin) => {
      const s = next(i), [start, y] = spots[state][i];
      if (!s) return {s: null, ghost: [start, y]};
      const [a, b] = spots[s][i];
      const rawStart = start + (p.x - origin.x) / unit, rawY = y + p.y - origin.y;
      const legal = Math.abs(rawStart - a) <= .5 && Math.abs(rawY - b) <= 27
        && p.y >= 0 && p.y <= 258;
      return {s: legal ? s : null, ghost: [clamp(rawStart, 0, i === 0 ? 5 : 8), clamp(rawY, liftY, fiveY)]};
    }, ({s, ghost}) => {
      if (s) paint(state, i, spots[s][i]);
      else paint(state, i, ghost);
      return s === 'joined' ? 'The ends meet exactly at 8 cm.' : s === 'lifted' ? 'Lift away 8 cm; leave 5 cm.'
        : s === 'detached' ? 'Park the separate 5 cm piece.' : 'Line up the piece with its outlined space before releasing.';
    }, () => paint(state), ({s}) => { if (s) change(s); }));
    render();
    return () => change('detached', 'Reset.');
  }

  // One equal-interval track primitive, used for one rounding choice and for
  // comparing two independent substitutions. Distances are drawn, not inferred from labels.
  function distanceTrack(view, lo, y, original) {
    const hi = lo + 10, x = scale(lo, hi);
    const fixed = group(view.art, `tens-${lo}-${hi}`), drawn = group(view.art, 'rounding-distances');
    axis(fixed, lo, hi, x, y, [lo, lo + 5, hi]);
    dot(fixed, x(lo + 5), y, 4, true);
    const tab = handle(view,`track-${lo}-${hi}`);
    const marker = dot(view.art,x(original ?? lo),y,7);
    marker.dataset.point = `track-${lo}-${hi}`;
    if (original !== undefined) {
      dot(fixed, x(original), y + 10, 3, true);
      text(fixed, 160, y - 90, `Original count: ${original}`, true);
    }
    const distances = n => [n - lo, hi - n];
    function paint(n) {
      drawn.replaceChildren();
      mark(view,tab,marker,x(n),y);
      view.art.append(marker);
      const [left,right] = distances(n);
      const end = left < right ? lo : hi;
      dot(drawn,x(end),y,6,true);
      text(drawn,160,y-22,`${n} → ${end}${left === right ? ' (tie)' : ''}`,true);
      if (original !== undefined && n !== original) {
        line(drawn, x(original), y + 10, x(n), y + 10, {stroke: accent, 'stroke-dasharray': '2 3'});
        line(drawn, x(n), y + 7, x(n), y + 13, {stroke: accent});
      }
      const [l, r] = distances(n);
      bracket(drawn, x(lo), x(n), y + 36, `${l} to ${lo}`);
      bracket(drawn, x(n), x(hi), y + 61, `${r} to ${hi}`);
    }
    function animate(from,to) { if (from !== to) motion(marker,[[x(from),y],[x(to),y]],[x(to),y]); }
    return {tab, paint, distances, animate, read: (p, origin, n) => snapped(p, origin, n, lo, hi, x, y - 32, y + 32)};
  }

  function nearest(parts) {
    const view = diagram(parts.scene, 'nearest-ten', 194), track = distanceTrack(view, 90, 106);
    text(view.art, 160, 18, 'Each gap is 1 unit', true);
    let n = 94;
    function meaning(at) {
      const [l, r] = track.distances(at);
      const rounded = l < r ? 90 : 100;
      const why = l === r ? 'The distances tie at the midpoint, so choose the greater ten.'
        : l === 0 || r === 0 ? 'It is already a multiple of ten.' : `${rounded} is nearer.`;
      return `${at} is ${l} from 90 and ${r} from 100. ${why} ${at} rounds to ${rounded}.`;
    }
    function render() {
      track.paint(n);
      edges.forEach((node,i) => limit(node,n === (i === 0 ? 90 : 100)));
      parts.setResetAvailable(n !== 94);
      parts.current.textContent = meaning(n);
      parts.equation.textContent = `${track.distances(n).join(' + ')} = 10 steps between 90 and 100`;
    }
    function change(at, prefix) {
      interrupt(view.frame);
      const old = n;
      n = at;
      render();
      if (!prefix) track.animate(old,n);
      announce(parts, prefix);
    }
    const edges = ['left','right'].map((side,i) => control(parts,`round-${side}`,`Step ${side} one unit`,() => change(n + (i ? 1 : -1))));
    pull(parts, view, track.tab, (p, o) => track.read(p, o, n), at => {
      track.paint(at ?? n);
      return at === null ? 'Release on the 90 to 100 track.' : meaning(at);
    }, () => track.paint(n), at => { if (at !== null && at !== n) change(at); });
    render();
    return () => change(94, 'Reset.');
  }

  const envelopeX = scale(0, 640);
  function envelopes(parent, x, y, a, b) {
    const left = rect(parent, x(0), y, x(a) - x(0), 24);
    const right = rect(parent, x(a), y, x(a + b) - x(a), 24, true);
    text(parent, (x(0) + x(a)) / 2, y + 17, a);
    text(parent, (x(a) + x(a + b)) / 2, y + 17, b);
    return [left,right];
  }
  function shiftBoundary(nodes, from, to, start, end) {
    if (reduced()) return;
    nodes.forEach((node,i) => {
      const w = i ? end-to : to-start;
      if (w < .05) return;
      const oldWidth = i ? end-from : from-start;
      node.style.transformOrigin = `${i ? to : start}px 0px`;
      node.animate([{transform:`translateX(${i ? from-to : 0}px) scaleX(${oldWidth/w})`},
        {transform:'none'}], {duration:320,easing:'ease-in-out'});
    });
  }
  function compensation(parts) {
    const view = diagram(parts.scene, 'compensation-strip', 214);
    const drawn = group(view.art, 'transfer'), detail = scale(368, 400), y = 159;
    const tab = handle(view,'shared-divider');
    text(view.art, 160, 20, 'Full strip: 625 envelopes');
    text(view.art, 160, 83, 'Boundary detail (enlarged)');
    let n = 368;
    function paint(at) {
      drawn.replaceChildren();
      const full = group(drawn, 'exact-total');
      const fullBars = envelopes(full,envelopeX,31,at,625-at);
      const boundary = line(full,envelopeX(at),25,envelopeX(at),60,{stroke:accent});
      const zoom = group(drawn, 'zoomed-boundary');
      const zoomBars = [rect(zoom,detail(368),y-7,detail(at)-detail(368),14),
        rect(zoom,detail(at),y-7,detail(400)-detail(at),14,true)];
      const units = group(zoom,'transferred-units');
      for (let i = 369; i < 400; i++) line(units,detail(i),y-5,detail(i),y+5,{'stroke-width':.8});
      axis(zoom, 368, 400, detail, y, [368, 400], {'stroke-width': 1});
      line(zoom, detail(370), y, detail(370), y + 10, {stroke: accent});
      text(zoom, detail(370) + 4, y + 43, '370', true);
      view.place(tab,detail(at),y);
      const divider = group(zoom,'shared-divider');
      line(divider,detail(at),y-16,detail(at),y+13,{stroke:accent,'stroke-width':3});
      dot(divider,detail(at),y-14,5);
      return {divider,boundary,fullBars,zoomBars};
    }
    function meaning(at) {
      const moved = at - 368;
      return `First pile: ${at}. Second pile: ${625 - at}. ${moved ? `${moved} moved from second to first in all.` : 'No envelopes transferred.'} ${at === 400 ? 'The divider is at the end of the detail.' : ''}`.trim();
    }
    function render(delta = 0) {
      const {divider,boundary,fullBars,zoomBars} = paint(n);
      if (delta) {
        const old = n-delta;
        motion(divider,[[detail(old),y],[detail(n),y]],[detail(n),y]);
        motion(boundary,[[envelopeX(old),y],[envelopeX(n),y]],[envelopeX(n),y]);
        shiftBoundary(fullBars,envelopeX(old),envelopeX(n),envelopeX(0),envelopeX(625));
        shiftBoundary(zoomBars,detail(old),detail(n),detail(368),detail(400));
      }
      stops.forEach(([node,target]) => limit(node,target() < 368 || target() > 400 || target() === n));
      parts.setResetAvailable(n !== 368 || delta !== 0);
      parts.current.textContent = meaning(n) + (delta ? ` Last move: first ${signed(delta)}, second ${signed(-delta)}.` : '');
      parts.equation.textContent = `${n} + ${625 - n} = 625 envelopes`;
    }
    function change(at, prefix) {
      interrupt(view.frame);
      const delta = at - n;
      n = at;
      render(prefix ? 0 : delta);
      announce(parts, prefix);
    }
    const stops = [
      ['give', 'Move one to the first pile', () => n + 1], ['return', 'Move one back to the second pile', () => n - 1],
      ['to-370', 'Set first pile to 370', () => 370], ['to-400', 'Set first pile to 400', () => 400],
      ['to-368', 'Return to the original piles', () => 368],
    ].map(([id,label,target]) => [control(parts,`transfer-${id}`,label,() => change(target())),target]);
    pull(parts, view, tab, (p, o) => snapped(p, o, n, 368, 400, detail, y-30, y+28), at => {
      paint(at ?? n);
      return at === null ? 'Release on the enlarged strip between 368 and 400.' : meaning(at);
    }, () => paint(n), at => { if (at !== null && at !== n) change(at); });
    render();
    return () => change(368, 'Reset.');
  }

  function estimate(parts) {
    const view = diagram(parts.scene, 'round-originals', 524);
    const original = [368, 257], rounded = [370, 260], names = ['first', 'second'];
    const tracks = [distanceTrack(view, 360, 108, 368), distanceTrack(view, 250, 296, 257)];
    let counts = [...original], note = '';
    const bars = group(view.art, 'original-and-estimate');
    text(view.art, 160, 405, 'Original and estimate · same scale');
    text(view.art, 160, 427, 'Original counts', true);
    envelopes(view.art, envelopeX, 435, ...original);
    text(view.art, 160, 479, 'Counts used for the estimate', true);
    function paint(values, traced = -1, at = null) {
      tracks.forEach((track, i) => track.paint(i === traced ? at : values[i]));
      bars.replaceChildren();
      envelopes(bars, envelopeX, 487, ...values);
    }
    function meaning(values) {
      const [a, b] = values.map((n, i) => n - original[i]);
      const used = Number(Boolean(a)) + Number(Boolean(b));
      const stage = ['Neither count rounded yet.', 'Only one count rounded.', 'Both counts rounded.'][used];
      return `${stage} First: ${values[0]} (${signed(a)}). Second: ${values[1]} (${signed(b)}). The original total is still 625. ${a + b ? `The current sum is ${a + b} above the exact total.` : 'The unrounded sum equals the exact total.'}`;
    }
    function render() {
      paint(counts);
      controls.forEach((node, i) => {
        node.textContent = counts[i] === original[i] ? `Round the ${names[i]} count to ${rounded[i]}` : `Restore the ${names[i]} count to ${original[i]}`;
      });
      parts.setResetAvailable(Boolean(note) || counts.some((n,i) => n !== original[i]));
      const total = counts[0] + counts[1];
      parts.current.textContent = `${note ? `${note} ` : ''}${meaning(counts)}`;
      parts.equation.textContent = `${counts[0]} + ${counts[1]} = ${total}${total === 630 ? ' · about 630 envelopes' : ' envelopes'}`;
    }
    function change(i, n) {
      interrupt(view.frame);
      const before = counts[i];
      counts[i] = n; note = '';
      render(); tracks[i].animate(before,n);
      announce(parts);
    }
    const controls = names.map((name, i) => control(parts, `estimate-${name}`, '', () => change(i, counts[i] === original[i] ? rounded[i] : original[i])));
    tracks.forEach((track, i) => {
      const legal = at => at === rounded[i] || at === original[i];
      pull(parts, view, track.tab, (p, o) => track.read(p, o, counts[i]), at => {
        if (at === null) { paint(counts); return 'Stay on this count’s track.'; }
        if (!legal(at)) {
          paint(counts,i,at);
          return `Tracing ${at} does not change the estimate. Compare both distances from ${original[i]}.`;
        }
        const values = counts.map((n, j) => j === i ? at : n);
        paint(values);
        return meaning(values);
      }, () => paint(counts), at => {
        if (legal(at) && at !== counts[i]) change(i,at);
        else if (at !== null && !legal(at)) {
          const [l,r] = track.distances(original[i]);
          note = `${at} did not replace ${original[i]}. The original is ${l} from the lower ten and ${r} from ${rounded[i]}, so round to ${rounded[i]}.`;
          render(); announce(parts);
        }
      });
    });
    render();
    return () => {
      interrupt(view.frame);
      counts = [...original]; note = '';
      render();
      announce(parts, 'Reset.');
    };
  }

  return {
    'unit-interval-walk-missing-part': {
      title: 'Count the moves, not the marks',
      instruction: 'How many gaps are between 8 and 13? Slide the point or step across the gaps. Start on 8 without counting a move, then return from 13.',
      setup: parts => walk(parts, false),
    },
    'open-number-jumps': {
      title: 'Jump through fifty and back',
      instruction: 'Which part of 27 gets you to 50? Follow each named jump. On the way back, take away the same 27 in a different split.',
      setup: jumps,
    },
    'join-measured-strips': {
      title: 'Fit the pieces at the seam',
      instruction: 'Where must the 5 cm piece start so there is no gap or overlap? Slide the strip or use the named actions. After joining, lift the 8 cm piece to see what remains.',
      setup: join,
    },
    'unit-interval-walk-follow-the-arrows': {
      title: 'Walk from the seam and back',
      instruction: 'Is your position the same as the distance you moved? Start at the 8 cm seam. Slide the point across the centimeter gaps or use the step buttons. Return from 13 cm.',
      setup: parts => walk(parts, true),
    },
    'nearest-multiple-line': {
      title: 'Compare the walks to 90 and 100',
      instruction: 'Which ten is nearer? Slide the point to any tick or step one unit at a time. Try the midpoint and both endpoints.',
      setup: nearest,
    },
    'integer-compensation-strip': {
      title: 'Transfer envelopes without changing the total',
      instruction: 'Slide the divider on the enlarged detail or use the transfer buttons. Check what the first pile gains, what the second loses, and where the full strip ends.',
      setup: compensation,
    },
    'round-two-original-counts': {
      title: 'Round the two counts separately',
      instruction: 'What happens to the sum if just one count is rounded? Explore each track by sliding its point. Use the nearer ten to round or return to the original tick to undo.',
      setup: estimate,
    },
  };
}
