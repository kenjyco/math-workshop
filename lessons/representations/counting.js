export function specifications(ui) {
  const {element, button, svg, setAttributes, diagram, svgLabel, dragTab, grip, redrawTab, interrupt} = ui;
  const range = n => Array.from({length: n}, (_, i) => i);
  const letters = 'ABCDEFGH';
  const words = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const ink = 'var(--ink)', soft = 'var(--soft)', surface = 'var(--surface)', accent = 'var(--action-ink)';
  const stroke = {stroke: ink, 'stroke-width': 1.5};
  const at = (node, [x, y]) => node.setAttribute('transform', `translate(${x} ${y})`);
  const xy = ({x, y}) => [x, y];
  const inBox = ([x, y], [l, t, w, h]) => x >= l && x <= l + w && y >= t && y <= t + h;
  const near = ([x, y], [a, b], r) => Math.hypot(x - a, y - b) <= r;
  const rect = (p, [x,y,width,height], a = {}) => svg(p, 'rect', {x,y,width,height,rx: 4,fill: surface,...stroke,...a});
  const line = (p, x1, y1, x2, y2, a = {}) => svg(p, 'line', {x1,y1,x2,y2,...stroke,...a});
  const circle = (p, r, a = {}) => svg(p, 'circle', {r,fill: surface,...stroke,...a});
  function label(p, x, y, text, size = 17) {
    const node = svgLabel(p, x, y, text);
    node.style.fontSize = `${size}px`;
    return node;
  }
  function target(p, box) {
    return rect(p, box, {fill: 'none', stroke: 'var(--boundary)', 'stroke-dasharray': '4 3'});
  }
  function action(parts, d, key, text, fn) {
    const b = button(parts.actions, key, text);
    b.addEventListener('click', () => { interrupt(d.frame); fn(); });
    return b;
  }
  const limit = (b, unavailable) => b.setAttribute('aria-disabled', String(Boolean(unavailable)));
  const choices = (parts, name) => {
    const group = element(parts.scene, 'div', 'representation-actions');
    group.setAttribute('role', 'group'); group.setAttribute('aria-label', name);
    parts.scene.prepend(group);
    return {...parts, actions: group};
  };
  function placeObject(node, position, moving) {
    const matrix = moving && node.parentNode?.getScreenCTM()?.inverse().multiply(node.getScreenCTM());
    node.getAnimations().forEach(a => a.cancel());
    at(node, position);
    const [x,y] = position;
    if (matrix && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        (Math.abs(matrix.e-x) > .1 || Math.abs(matrix.f-y) > .1)) {
      node.animate([{transform:`translate(${matrix.e}px,${matrix.f}px)`},
        {transform:`translate(${x}px,${y}px)`}], {duration:320,easing:'ease-out'});
    }
  }
  function announce(parts, lead = '') {
    parts.status.textContent = `${lead ? `${lead} ` : ''}${parts.current.textContent} ${parts.equation.textContent}`.trim();
  }
  function picker(parent, d, title, choices, change = () => {}) {
    const labelNode = element(parent, 'label', '', title);
    const input = element(labelNode, 'select');
    input.setAttribute('aria-label', title);
    input.style.minHeight = '48px';
    choices.forEach(([v, t]) => { element(input, 'option', '', t).value = v; });
    input.addEventListener('change', () => { interrupt(d.frame); change(input.value); });
    return input;
  }
  // Move the drawing only while held. Resolve the pointer against fixed landing geometry;
  // an interrupted or invalid drop restores the same committed nodes and counts.
  function drag(parts, d, node, handlers) {
    dragFrom(parts, d, node, () => handlers);
  }
  function dragFrom(parts, d, node, choose, remote = false) {
    const {begin,...gesture} = dragGesture(parts,d,node,choose,remote);
    grip(node,begin,[d.frame],gesture);
  }
  function dragGesture(parts,d,node,choose,remote = false) {
    return {
      begin(e) {
        const task = choose(e);
        return task && {task, start: task.position(), press: xy(d.point(e))};
      },
      preview(s, e, moved) {
        if (!s) return;
        const p = xy(d.point(e)), dest = moved ? s.task.hit(p) : undefined;
        if (moved) s.task.draw(remote ? p : s.start.map((n, i) => n + p[i] - s.press[i]), dest);
        const text = s.task.cue(dest, moved);
        if (node instanceof HTMLElement) redrawTab(node, parts.describePreview, text);
        else parts.describePreview(text);
      },
      clear(s) {
        if (!s) return;
        s.task.render();
        if (node instanceof HTMLElement) redrawTab(node, parts.describePreview, '');
        else parts.describePreview('');
      },
      finish(s, e, moved) {
        if (!s) return false;
        const p = xy(d.point(e));
        if (moved) {
          const dest = s.task.hit(p);
          if (dest !== undefined) s.task.commit(dest);
        } else if (near(p, s.press, 12)) s.task.tap?.();
        return false; // The equivalent native controls are separate from the drawing.
      },
    };
  }
  // A single drawing surface preserves precise grabs without stacking hit boxes.
  // The separate, full-size tab uses the very same move for the named selection.
  function grabbed(target, root, tasks) {
    for (let node = target; node && node !== root; node = node.parentNode) {
      if (tasks.has(node)) return tasks.get(node);
    }
  }
  function chosenTab(parts, d, x, y, pick, choices, name, text) {
    const tab = dragTab(d.frame, `Drag the selected ${name}`, '');
    const update = () => { tab.textContent = text(+pick.value); };
    d.place(tab,x,y);
    pick.addEventListener('change', update);
    dragFrom(parts,d,tab,() => choices()[+pick.value],true);
    return {tab,update};
  }
  // Both authored views use the native disclosure in the same worked passage.
  // Opening a sibling view hides the previous toolbar without resetting its work.
  function alternateSubview(scene, otherKey) {
    const root = scene.closest('.representation');
    const opener = root?.querySelector('.representation-open');
    opener?.addEventListener('click', () => {
      if (opener.getAttribute('aria-expanded') !== 'false') return;
      const peer = Array.from(root.parentNode?.children ?? []).find(node => node.dataset.representationKey === `counting/${otherKey}`);
      peer?.querySelector('.representation-open[aria-expanded="true"]')?.click();
    });
  }
  function token(parent, id, r, name = '', marked = false) {
    const g = svg(parent, 'g', {'data-object': id});
    if (marked) circle(g, r + 4, {fill: 'none', 'stroke-width': 2.4});
    const disk = circle(g, r);
    const text = label(g, 0, name ? -1 : 5, name, r < 10 ? 13 : 16);
    return {g, disk, text};
  }
  function badge(parent, x, y, n, size = 15) {
    const g = svg(parent, 'g', {'data-count-badge': n, 'pointer-events': 'none'});
    at(g, [x,y]);
    circle(g, size / 2 + 2, {fill: soft});
    label(g, 0, size / 3, String(n), size);
  }

  function objectRoute(parts) {
    const d = diagram(parts.scene, 'count-route', 356);
    const point = event => {
      const p = d.point(event);
      return [p.x, mode === 'scattered' ? p.y : p.y * 302 / 356];
    };
    const base = svg(d.art, 'g', {}), objects = svg(d.art, 'g', {}), badges = svg(d.art, 'g', {'pointer-events': 'none'});
    const dish = [14,180,292,115];
    const points = {
      circle: range(20).map(i => [160 + 114 * Math.sin(i * Math.PI / 10), 151 - 114 * Math.cos(i * Math.PI / 10)]),
      line: range(20).map(i => [13 + 15.45 * i, 151]),
      rectangle: range(20).map(i => [40 + 60 * (i % 5), 52 + 65 * Math.floor(i / 5)]),
      scattered: [[104,44],[252,52],[169,68],[47,78],[281,98],[218,112],[110,119],[35,142],[166,149],[268,154]],
    };
    const all = range(20), reverse = a => [...a].reverse();
    const byColumn = all.map(i => (i % 4) * 5 + Math.floor(i / 4));
    const routes = {
      circle: [[0,...reverse(all.slice(1))], all],
      line: [all,reverse(all)],
      rectangle: [all,reverse(all),byColumn,reverse(byColumn)],
    };
    const hints = {
      circle: 'Touch the ring first. Choose either way around.',
      line: 'Start at either end. Keep going toward the other end.',
      rectangle: 'Finish a row or column before starting the next one.',
      scattered: 'Slide each counter into the dish. It stays there once counted.',
    };
    let mode = 'circle', order = [], nodes = [], scatterMoves = [], scatterTasks = new Map();
    const modes = element(parts.scene, 'fieldset', 'representation-count-modes');
    parts.scene.prepend(modes);
    Object.assign(modes.style, {maxWidth:'27rem', minInlineSize:'0', boxSizing:'border-box',
      margin:'0 0 .75rem', padding:'.25rem .65rem .65rem', border:'1px solid var(--boundary)', borderRadius:'.45rem'});
    element(modes, 'legend', '', 'Arrangement').style.fontWeight = '700';
    const layout = picker(modes, d, 'Layout', [['circle','Circle'],['line','Line'],['rectangle','Rectangle'],['scattered','Scattered']], setLayout);
    const forward = action(parts, d, 'count-forward', '', () => step(0));
    const alternate = action(parts, d, 'count-alternate', '', () => step(1));
    const columns = action(parts, d, 'count-columns', 'Count next down columns', () => step(2));
    const up = action(parts, d, 'count-columns-up', 'Count next up columns', () => step(3));
    const restart = action(parts, d, 'count-restart', 'Clear this route', () => { order = []; render(); announce(parts, 'Route cleared.'); });
    const scatterLabel = i => String.fromCharCode(65+i);
    const scatterPick = picker(parts.actions,d,'Scattered counter',range(10).map(i => [i,`Counter ${scatterLabel(i)}`]), () => render());
    const scatterMove = action(parts,d,'count-chosen-counter','Move selected counter to dish',() => visit(Number(scatterPick.value)));
    const scatterTab = chosenTab(parts,d,160,327,scatterPick,() => scatterMoves,'counter',scatterLabel);
    const validRoutes = a => routes[mode].filter(path => a.every((id,i) => id === path[i]));
    const canVisit = (a, id) => mode === 'scattered' ? id >= 0 && !a.includes(id)
      : validRoutes(a).some(path => path[a.length] === id && id >= 0);
    const dishSpot = k => [48 + (k % 5) * 56, 225 + Math.floor(k / 5) * 43];
    const position = (i, a = order) => mode === 'scattered' && a.includes(i) ? dishSpot(a.indexOf(i)) : points[mode][i];
    function draw(a) {
      badges.replaceChildren();
      nodes.forEach(({g,disk},i) => {
        const [x,y] = position(i,a), k = a.indexOf(i);
        at(g,[x,y]);
        g.setAttribute('data-region', mode === 'scattered' && k >= 0 ? 'dish' : 'mat');
        disk.setAttribute('fill', k >= 0 ? soft : surface);
        if (k < 0) return;
        if (mode === 'line') {
          const dy = i % 2 ? 28 : -28;
          line(badges,x,y + Math.sign(dy) * 6,x,y+dy,{stroke:'var(--boundary)'});
          badge(badges,x,y+dy,k+1,14);
        } else if (mode === 'circle' && i === 0) {
          badge(badges,x,y+22,k+1,14);
        } else if (mode === 'scattered') badge(badges,x,y+10,k+1,13);
        else badge(badges,x,y,k+1,mode === 'circle' ? 14 : 16);
      });
    }
    let rejection = '';
    const syncReset = (preview = false) => parts.setResetAvailable?.(
      mode !== 'circle' || order.length > 0 || Boolean(rejection) || preview);
    function render(cue = '') {
      rejection = cue;
      syncReset();
      draw(order);
      const k = order.length, n = nodes.length;
      const direction = mode === 'circle' && k > 1 ? ` ${order[1] === 1 ? 'Clockwise' : 'Counterclockwise'} from the ring.` : '';
      const progress = k === n ? `The last word is ${words[n]}. That counts the whole ${mode === 'scattered' ? 'dish' : 'layout'}.${direction}`
        : k ? `${k} counted; keep giving each counter one word.${direction}` : hints[mode];
      parts.current.textContent = cue && k ? `${cue} ${progress}` : cue || progress;
      parts.equation.textContent = k === n ? `${n} counters altogether` : k ? `Last touch: ${words[k]}` : '';
      forward.textContent = {circle:'Count next counterclockwise',line:'Count next from the left',rectangle:'Count next across rows',scattered:'Move next counter to dish'}[mode];
      alternate.textContent = {circle:'Count next clockwise',line:'Count next from the right',rectangle:'Count next across rows in reverse'}[mode] || '';
      alternate.hidden = mode === 'scattered';
      scatterMove.hidden = scatterPick.parentNode.hidden = mode !== 'scattered';
      columns.hidden = up.hidden = mode !== 'rectangle';
      scatterTab.tab.hidden = mode !== 'scattered';
      scatterTab.tab.style.display = scatterTab.tab.hidden ? 'none' : '';
      scatterTab.update();
      [forward,alternate,columns,up].forEach((b,i) => {
        b.disabled = k === n || (mode !== 'scattered' && !!routes[mode][i] && !validRoutes(order).includes(routes[mode][i]));
      });
      restart.disabled = k === 0;
      scatterMove.disabled = order.includes(Number(scatterPick.value));
    }
    function step(route) {
      if (order.length === nodes.length) { announce(parts, 'Every counter already has a word.'); return; }
      const id = mode === 'scattered' ? all.slice(0,10).find(i => !order.includes(i)) : routes[mode][route][order.length];
      if (mode !== 'scattered' && !validRoutes(order).includes(routes[mode][route])) {
        announce(parts, 'Clear the route to change direction.'); return;
      }
      visit(id);
    }
    function visit(id) {
      if (canVisit(order,id)) { order.push(id); render(); announce(parts); }
      else announce(parts, 'That is not the next uncounted counter.');
    }
    function hit(p) {
      return points[mode].findIndex(([x,y]) => mode === 'line' ? Math.abs(p[0]-x) <= 7.6 && Math.abs(p[1]-y) <= 20 : near(p,[x,y],mode === 'circle' ? 16 : 23));
    }
    // A normal release commits each valid visit, even off the drawing. Cancelled
    // gestures still restore the count from before the press via the shared grip.
    const sweep = e => ({visits:[...order], first:hit(point(e))});
    function acquire(s, id) {
      if (s.first < 0 || !canVisit(s.visits,id)) return false;
      s.visits.push(id);
      return true;
    }
    function tapCue(id) {
      const counted = order.indexOf(id);
      if (counted >= 0) return `That counter already got ${words[counted+1]}.`;
      if (order.length) return 'Don’t skip a counter. Touch the next one.';
      return {circle:'Touch the ringed counter for one.', line:'Start at either end for one.',
        rectangle:'Start at the top-left or bottom-right for one.'}[mode];
    }
    const sweepGesture = {
      preview(s,e) {
        if (acquire(s,hit(point(e)))) { draw(s.visits); syncReset(true); }
      },
      clear() { draw(order); syncReset(); },
      finish(s,e,moved) {
        const id = hit(point(e));
        acquire(s,id);
        if (s.visits.length > order.length) { order = s.visits; render(); announce(parts); }
        // A tap is a deliberate choice; gaps and revisits during a sweep are not.
        else if (!moved && id >= 0 && id === s.first) { render(tapCue(id)); announce(parts); }
        return false;
      },
    };
    // The painted board is one continuous sweep surface; in Scattered the same
    // surface dispatches a grab only when the press actually hit a counter.
    const scatterGesture = dragGesture(parts,d,d.art,e => grabbed(e.target,d.art,scatterTasks));
    grip(d.art,e => mode === 'scattered' ? scatterGesture.begin(e) : sweep(e),[d.frame], {
      preview: (...args) => (mode === 'scattered' ? scatterGesture : sweepGesture).preview(...args),
      clear: s => (mode === 'scattered' ? scatterGesture : sweepGesture).clear(s),
      finish: (...args) => (mode === 'scattered' ? scatterGesture : sweepGesture).finish(...args),
    });
    function setLayout(next) {
      mode = next; order = [];
      d.art.setAttribute('viewBox', `0 0 320 ${next === 'scattered' ? 356 : 302}`);
      base.replaceChildren(); objects.replaceChildren();
      // A painted sweep field, not twenty overlapping invisible targets.
      svg(base,'path',{d:'M 2 2 H 318 V 300 H 2 Z',fill:surface,stroke:'var(--boundary)'});
      if (next === 'scattered') {
        rect(base,dish,{fill:soft}); label(base,160,202,'Counted dish');
        label(base,160,20,'Mat');
      } else if (next === 'circle') {
        const track = circle(base,114,{fill:'none',stroke:'var(--boundary)','stroke-dasharray':'3 4'}); at(track,[160,151]);
        label(base,160,146,'Start at the ring'); label(base,160,170,'↶   or   ↷',20);
      } else if (next === 'line') {
        line(base,13,151,307,151); label(base,160,92,'Start at either end');
      } else {
        label(base,160,20,'Across rows or down columns');
      }
      nodes = points[mode].map((_,i) => token(objects,i+1,mode === 'line' ? 5.8 : mode === 'circle' ? 10 : 15,
        mode === 'scattered' ? scatterLabel(i) : '',mode === 'circle' && i === 0));
      scatterPick.value = '0';
      scatterMoves = next === 'scattered' ? nodes.map(({g},i) => ({
        position: () => position(i),
        hit: p => !order.includes(i) && inBox(p,dish) ? i : undefined,
        draw: p => { if (!order.includes(i)) at(g,p); }, render: () => draw(order), commit: visit,
        cue: dest => dest !== undefined ? 'Release to count this counter into the dish.' : order.includes(i) ? 'This counter is already in the dish.' : 'Slide this counter into the dish.',
      })) : [];
      scatterTasks = new Map(scatterMoves.map((task,i) => [nodes[i].g,task]));
      render(); announce(parts);
    }
    setLayout('circle'); parts.status.textContent = '';
    alternateSubview(parts.scene,'rearrange-and-recount');
    return () => { interrupt(d.frame); layout.value = 'circle'; setLayout('circle'); announce(parts,'Reset.'); };
  }

  function rearrange(parts) {
    const d = diagram(parts.scene, 'recount-mat', 231);
    const compact = range(7).map(i => [55 + 35*i,63]);
    const spread = [[27,54],[71,88],[115,52],[160,88],[205,52],[249,88],[293,54]];
    const authored = [6,2,5,0,4,1,3];
    let spreadOut = false, order = [], added = false, change = '';
    rect(d.art,[2,2,316,172]);
    rect(d.art,[120,178,80,51]);
    const heading = label(d.art,160,21,'');
    label(d.art,160,192,'Reserve',13);
    const nodes = Array.from(letters,(name,i) => {
      const figure = token(d.art,name,13,name,i === 0);
      figure.g.dataset.button = name;
      figure.g.style.cursor = 'pointer';
      figure.badges = svg(figure.g,'g',{'pointer-events':'none'});
      figure.g.addEventListener('click',() => visit(i));
      return figure;
    });
    const toggle = action(parts,d,'show-spread','Spread the buttons',() => {
      spreadOut = !spreadOut;
      order = [];
      change = spreadOut ? 'Ringed A moved from first to fourth. No button joined or left.'
        : 'Ringed A is back at the start. No button joined or left.';
      render(true); announce(parts);
    });
    const next = action(parts,d,'recount-next','Count next button',() => {
      const ids = spreadOut ? authored : range(7);
      const id = [...ids,...(added ? [7] : [])].find(i => !order.includes(i));
      if (id !== undefined) visit(id);
    });
    const clear = action(parts,d,'fresh-recount','Clear the count',() => { order = []; change = ''; render(); announce(parts); });
    const extra = action(parts,d,'add-h','Add H to the mat',() => {
      if (!added && order.length !== 7) return;
      added = !added;
      const hadH = order.includes(7);
      order = order.filter(i => i !== 7);
      // If H was counted early, the remaining badges are renumbered on removal.
      change = added ? 'H joined the same seven. Count H next.' : 'Only H left the mat.';
      render(true); announce(parts,hadH && !added ? 'Removed H’s count.' : '');
    });
    // H has a separate row below the deepest count badge in either arrangement.
    const position = i => i === 7 ? [160,added ? 136 : 212] : spreadOut ? spread[authored.indexOf(i)] : compact[i];
    const motions = new Set();
    const syncReset = () => parts.setResetAvailable?.(spreadOut || added || order.length > 0 || motions.size > 0);
    function render(moving = false, reset = false) {
      if (moving || reset) motions.clear();
      const motion = moving && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      nodes.forEach(({g,disk,badges},i) => {
        const p = position(i), k = order.indexOf(i);
        if (moving || reset || !g.hasAttribute('transform')) {
          // SVG attribute transforms can read as CSS 'none' in WebKit. Measure
          // the letter in the mat's coordinates, including any running motion.
          const from = motion ? d.art.getScreenCTM().inverse().multiply(g.getScreenCTM()) : null;
          g.getAnimations().forEach(animation => animation.cancel());
          at(g,p);
          const to = `translate(${p[0]}px,${p[1]}px)`;
          if (from && (Math.abs(from.e - p[0]) > .01 || Math.abs(from.f - p[1]) > .01)) {
            const timing = i === 0 ? {duration: 470} : {duration: 365};
            const pending = g.animate([{transform:`translate(${from.e}px,${from.f}px)`},{transform:to}],{...timing,easing:'ease-in-out'});
            motions.add(pending);
            pending.onfinish = () => { motions.delete(pending); syncReset(); };
          }
        }
        g.dataset.region = i === 7 && !added ? 'reserve' : 'mat';
        g.style.cursor = g.dataset.region === 'reserve' || k >= 0 ? 'default' : 'pointer';
        disk.setAttribute('fill',k >= 0 ? soft : surface);
        badges.replaceChildren();
        if (k >= 0) badge(badges,0,11,k+1,13);
      });
      const n = added ? 8 : 7, k = order.length;
      heading.textContent = spreadOut ? 'Spread out' : 'Close together';
      parts.current.textContent = [change,k === n ? `Last word: ${words[n]}.` : k ? `${k} counted.` : 'Count each button on the mat once.',
        !added && !change && k < 7 ? 'Count all seven before adding H.' : ''].filter(Boolean).join(' ');
      parts.equation.textContent = k === n ? `${n} buttons altogether` : added && k === 7 ? '7 buttons + 1 more' : '';
      toggle.textContent = spreadOut ? 'Bring the buttons close' : 'Spread the buttons';
      extra.textContent = added ? 'Return H to reserve' : 'Add H to the mat';
      extra.disabled = !added && k !== 7;
      next.disabled = k === n;
      clear.disabled = k === 0;
      syncReset();
    }
    function visit(i) {
      if (i === 7 && !added || order.includes(i)) return;
      order.push(i);
      if (i === 7) change = 'H was the only button added.';
      render(); announce(parts,`${letters[i]} gets ${words[order.length]}.`);
    }
    render();
    alternateSubview(parts.scene,'count-object-route');
    return () => {
      interrupt(d.frame); spreadOut = added = false; order = []; change = '';
      render(false,true); announce(parts,'Reset.');
    };
  }

  function countPath(parts, bundles) {
    const end = bundles ? 120 : 100, start = bundles ? 97 : 1;
    const cw = 30, ch = 30, x0 = 10, y0 = 26, bottom = y0 + end / 10 * ch;
    const trayTop = bottom + 42;
    const d = diagram(parts.scene, 'ten-column-path', bundles ? trayTop + 143 : bottom + 35);
    const row = n => Math.floor((n - 1) / 10), col = n => (n - 1) % 10;
    const cellAt = n => [x0 + col(n) * cw, y0 + row(n) * ch];
    const chart = svg(d.art,'g',{});
    label(chart,160,19,`1 to ${end} · ten cells in a row`);
    const cells = range(end).map(i => {
      const n = i + 1, [x,y] = cellAt(n);
      const r = rect(chart,[x,y,cw,ch],{rx:0,'data-cell':n,stroke:'var(--boundary)','stroke-width':.9});
      label(chart,x+cw/2,y+20,String(n),16).setAttribute('pointer-events','none');
      return r;
    });
    const inspectOutline = rect(chart,[x0,y0,10*cw,ch],{rx:0,fill:'none','stroke-width':3,'stroke-dasharray':'5 3','pointer-events':'none','data-inspected-row':''});
    const detailText = label(d.art,160,bottom+21,'');
    let mode = 1, n = start, inspecting = false, crossing = '', regroup = '';
    const earlier = action(parts,d,'path-back','Back one cell',() => step(-1));
    const later = action(parts,d,'path-next','Next cell',() => step(1));
    let ones, tens, inspect;
    if (bundles) inspect = action(parts,d,'inspect-ten','Inspect last full row',() => {
      inspecting = !inspecting; render(); announce(parts,inspecting ? 'Ten cells in this row make one bundle; the cursor did not move.' : 'Row outline removed.');
    });
    else {
      const modes = choices(parts,'Count the chart');
      ones = action(modes,d,'path-ones','Count by ones',() => setMode(1));
      tens = action(modes,d,'path-tens','Count by tens',() => setMode(10));
    }

    // A stick has one stable SVG node even as its position changes from loose to tied.
    const bands = [], sticks = [];
    if (bundles) {
      rect(d.art,[10,trayTop,300,137],{fill:soft});
      label(d.art,160,trayTop+17,'Tied bundles · ten sticks each');
      const strip = svg(d.art,'g',{});
      for (const i of range(12)) {
        for (const j of range(10)) sticks.push(line(strip,0,0,0,18,{'stroke-width':1.1,'data-stick':10*i+j+1}));
      }
      for (const i of range(12)) bands.push(rect(d.art,[25+i*24,trayTop+42,15,6],{rx:1,fill:surface,'data-band':i+1}));
      line(d.art,18,trayTop+73,302,trayTop+73,{stroke:'var(--boundary)'});
      label(d.art,160,trayTop+94,'Loose sticks');
    }
    const low = () => mode === 10 ? 0 : start;
    const legal = v => v >= low() && v <= end;
    function paint(value, moving = false) {
      cells.forEach((cell,i) => {
        const v = i+1, here = v === value, next = v === value + mode, done = mode === 10 && v <= value;
        setAttributes(cell, {fill: here || done ? soft : surface, stroke: here || next ? accent : 'var(--boundary)',
          'stroke-width': here ? 2.5 : next ? 1.8 : .9, 'stroke-dasharray': next ? '3 2' : 'none',
          'data-cell-state': here ? 'current' : next ? 'next' : done ? 'completed' : 'ordinary'});
      });
      const complete = Math.floor(value/10);
      setAttributes(inspectOutline,{visibility: inspecting ? 'visible' : 'hidden', y:y0+(complete-1)*ch});
      bands.forEach((b,i) => b.setAttribute('visibility',i < complete ? 'visible' : 'hidden'));
      sticks.forEach((s,i) => {
        const tied = i < complete*10;
        const x = tied ? 26+Math.floor(i/10)*24+(i%10)*1.45 : 57+(i%10)*23;
        const y = trayTop + (tied ? 33 : 103);
        const visible = i < value;
        const wasVisible = s.getAttribute('visibility') === 'visible';
        if (!moving || visible !== wasVisible || s.getAttribute('transform') !== `translate(${x} ${y})`) {
          placeObject(s,[x,y],moving && wasVisible && visible);
          setAttributes(s,{y1:0,y2:23,visibility:visible ? 'visible' : 'hidden','data-region':tied ? 'bundle' : 'loose'});
          if (moving && visible && !wasVisible && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            if (tied) {
              const looseX = 57+(i%10)*23, looseY = trayTop+103;
              s.animate([{transform:`translate(${looseX}px,${looseY}px)`,opacity:0},
                {transform:`translate(${x}px,${y}px)`,opacity:1}],{duration:320,easing:'ease-out'});
            } else s.animate([{opacity:0},{opacity:1}],{duration:260});
          }
        }
      });
    }
    function render(moving = false) {
      paint(n,moving);
      const prev = n-mode, next = n+mode;
      detailText.textContent = crossing || (n === end ? 'End of the chart' : mode === 10 ? 'Each completed row counts ten' : `At ${n} · next is ${next}`);
      limit(earlier,!legal(prev)); limit(later,!legal(next));
      earlier.textContent = bundles ? 'Take away the last stick' : mode === 10 ? 'Back one whole row' : 'Back one cell';
      later.textContent = n === end ? `Finished at ${end}` : bundles ? n%10 === 9 ? 'Add one and tie ten' : 'Add one stick' : mode === 10 ? 'Count one more row' : 'Count the next cell';
      if (!bundles) {
        ones.setAttribute('aria-pressed',String(mode === 1)); tens.setAttribute('aria-pressed',String(mode === 10));
      } else {
        inspect.setAttribute('aria-pressed',String(inspecting));
      }
      parts.setResetAvailable(mode !== 1 || n !== start || inspecting || Boolean(crossing));
      const full = Math.floor(n/10), loose = n%10;
      const placeText = `At ${n}: row ${row(n)+1}, column ${col(n)+1}.`;
      parts.current.textContent = mode === 10 ? `${full === 0 ? 'No rows counted yet.' : `${full} full ${full === 1 ? 'row' : 'rows'} counted; last word ${n}.`} Each row holds ten cells.`
        : `${placeText}${crossing ? ` ${crossing}.` : ''}${bundles ? ` ${full} tied bundles and ${loose} loose ${loose === 1 ? 'stick' : 'sticks'}.${regroup ? ` ${regroup}` : ''}${inspecting ? ` The last full row ends at ${10*full} and contains ten cells.` : ''}` : (n === end ? ' End of the chart.' : '')}`;
      parts.equation.textContent = bundles ? `${n} = ${full} × 10 + ${loose}` : mode === 10 && n ? `${full} × 10 = ${n}` : '';
    }
    function setMode(next) {
      if (mode !== next) { mode = next; n = low(); crossing = ''; render(); }
      announce(parts);
    }
    function step(dir) {
      const next = n + dir * mode;
      if (!legal(next)) { announce(parts,dir > 0 ? `Stop at ${end}.` : 'This is the starting point.'); return; }
      crossing = mode === 1 && row(n) !== row(next) ? `${n} → ${next} across rows` : '';
      regroup = bundles && Math.floor(n/10) !== Math.floor(next/10) ? dir > 0
        ? 'The new stick joins nine loose sticks. All ten are tied.' : 'The last bundle opens and its last stick leaves. Nine are loose again.' : '';
      n = next; render(true); announce(parts);
    }
    function chartCell(p) {
      const [x,y] = p;
      if (x < x0 || x >= x0+10*cw || y < y0 || y >= bottom) return 0;
      return 1 + Math.floor((y-y0)/ch)*10 + Math.floor((x-x0)/cw);
    }
    // Chart cells are taps, not drag handles. Keep the full chart scrollable.
    chart.addEventListener('click', event => {
      const v = chartCell(xy(d.point(event)));
      if (!v) return;
      if (v === n + mode) step(1);
      else if (v === n - mode && legal(v)) step(-1);
      else {
        const cue = n === end ? `Stop at ${end}, or step back.` : 'Choose the outlined next cell.';
        detailText.textContent = cue;
        parts.setResetAvailable(true);
        announce(parts,cue);
      }
    });
    render();
    return () => { interrupt(d.frame); mode = 1; n = start; inspecting = false; crossing = regroup = ''; render(); announce(parts,'Reset.'); };
  }

  // Both matching views use the same one-partner-per-side relation. The cups
  // edit it a pair at a time; alignment builds it in column order.
  function matching() {
    const pairs = new Map(); // right identity -> left identity
    return {
      clear: () => pairs.clear(),
      get: right => pairs.get(right),
      has: left => [...pairs.values()].includes(left),
      right: left => [...pairs.keys()].find(r => pairs.get(r) === left),
      get size() { return pairs.size; },
      entries: () => pairs.entries(),
      pair(left,right) {
        if (pairs.has(right) || this.has(left)) return false;
        pairs.set(right,left); return true;
      },
      unpair: left => pairs.delete([...pairs.keys()].find(r => pairs.get(r) === left)),
    };
  }

  function spoonsAndCups(parts) {
    const d = diagram(parts.scene,'cup-matching',358);
    const match = matching();
    const table = [10,25,300,88];
    const spoonHomes = range(6).map(i => [60+40*i,72]);
    const far = [27,133,187,293,80,240].map(x => [x,165]);
    const close = [50,138,182,270,94,226].map(x => [x,238]);
    const reserve = [[117,322],[203,322]];
    let onMat, closer;
    const base = svg(d.art,'g',{});
    svg(base,'path',{d:'M 2 2 H 318 V 353 H 2 Z',fill:surface,stroke:'var(--boundary)'});
    target(base,table); label(base,160,43,'Spoon table');
    label(base,160,133,'Spread places'); label(base,160,205,'Closer places');
    label(base,160,291,'Reserve');
    const placeLabels = [...far,...close,...reserve].map(([x,y],i) => {
      target(base,[x-19,y-21,38,42]);
      return label(base,x,y+6,letters[i >= 12 ? i-8 : i%6],15);
    });
    const cupLayer = svg(d.art,'g',{}), spoonLayer = svg(d.art,'g',{});
    const cups = range(6).map(i => {
      const g = svg(cupLayer,'g',{'data-cup':letters[i]});
      rect(g,[-21,-21,42,43],{fill:'none',stroke:'none','pointer-events':'none'});
      const shape = svg(g,'path',{d:'M -17 -15 H 14 L 10 19 H -12 Z M 14 -10 Q 27 -13 21 1 Q 18 7 12 8',fill:surface,...stroke,'stroke-width':2});
      label(g,-4,12,letters[i],16);
      return {g,shape};
    });
    const spoons = range(6).map(i => {
      const g = svg(spoonLayer,'g',{'data-spoon':i+1});
      rect(g,[-9,-18,18,36],{fill:'none',stroke:'none','pointer-events':'none'});
      svg(g,'ellipse',{cx:0,cy:-7,rx:8,ry:10,fill:soft,...stroke});
      line(g,0,3,0,17,{'stroke-width':3});
      label(g,0,-3,String(i+1),12);
      return g;
    });
    const spoonPick = picker(parts.actions,d,'Spoon',range(6).map(i => [i,`Spoon ${i+1}`]));
    const cupPick = picker(parts.actions,d,'Cup',range(6).map(i => [i,`Cup ${letters[i]}`]));
    const pairButton = action(parts,d,'pair-spoon','Put selected spoon in selected cup',() => pair(+spoonPick.value,+cupPick.value));
    const unpairButton = action(parts,d,'unpair-spoon','Return selected spoon to table',() => unpair(+spoonPick.value));
    const spacingButton = action(parts,d,'space-cup','Slide selected cup closer or farther',() => changeCup(+cupPick.value,'space'));
    const bringButton = action(parts,d,'bring-cup','Bring selected reserve cup',() => changeCup(+cupPick.value,'bring'));
    const returnButton = action(parts,d,'return-cup','Return selected cup to reserve',() => changeCup(+cupPick.value,'return'));
    const canBring = i => i >= 4 && !onMat[i] && range(4).every(j => match.get(j) !== undefined);
    const canReturn = i => i >= 4 && onMat[i] && match.get(i) === undefined;
    const cupPos = i => onMat[i] ? (closer[i] ? close : far)[i] : reserve[i-4];
    const inCup = ([x,y]) => [x+7,y-12];
    const spoonPos = i => match.has(i) ? inCup(cupPos(match.right(i))) : spoonHomes[i];
    const legalPair = (i,j) => onMat[j] && match.get(j) === undefined && !match.has(i);
    function paint(moving = false) {
      cups.forEach(({g,shape},i) => {
        placeObject(g,cupPos(i),moving);
        g.setAttribute('data-place',onMat[i] ? closer[i] ? 'close' : 'spread' : 'reserve');
        g.setAttribute('data-partner',match.get(i) === undefined ? '' : match.get(i)+1);
        placeLabels[i].setAttribute('visibility',onMat[i] && !closer[i] ? 'hidden' : 'visible');
        placeLabels[6+i].setAttribute('visibility',onMat[i] && closer[i] ? 'hidden' : 'visible');
        if (i >= 4) placeLabels[8+i].setAttribute('visibility',onMat[i] ? 'visible' : 'hidden');
        shape.setAttribute('fill',match.get(i) === undefined ? surface : soft);
      });
      spoons.forEach((g,i) => { placeObject(g,spoonPos(i),moving); g.setAttribute('data-partner',match.has(i) ? letters[match.right(i)] : ''); });
    }
    function controls() {
      const s = +spoonPick.value, c = +cupPick.value, cup = letters[c];
      pairButton.textContent = `Put spoon ${s+1} in cup ${cup}`;
      unpairButton.textContent = `Return spoon ${s+1} to the table`;
      spacingButton.textContent = closer[c] ? `Spread cup ${cup} out` : `Move cup ${cup} closer`;
      bringButton.textContent = `Bring cup ${cup} from reserve`;
      returnButton.textContent = `Return cup ${cup} to reserve`;
      limit(pairButton,!legalPair(s,c)); limit(unpairButton,!match.has(s)); limit(spacingButton,!onMat[c]);
      limit(bringButton,!canBring(c)); limit(returnButton,!canReturn(c));
      cups.forEach(({shape},i) => shape.setAttribute('stroke-width',i === c ? 3.5 : 2));
      spoons.forEach((g,i) => g.querySelector('ellipse').setAttribute('stroke-width',i === s ? 3 : 1.5));
      parts.setResetAvailable(match.size > 0 || onMat.slice(4).some(Boolean) || closer.some(Boolean) || s !== 0 || c !== 0);
    }
    spoonPick.addEventListener('change',() => { controls(); announce(parts,`Selected spoon ${+spoonPick.value+1}.`); });
    cupPick.addEventListener('change',() => { controls(); announce(parts,`Selected cup ${letters[+cupPick.value]}.`); });
    function render(moving = false, feedback = '') {
      paint(moving); controls();
      const c = onMat.filter(Boolean).length, p = match.size;
      const cupText = range(6).filter(i => onMat[i]).map(i => `${letters[i]} ${match.get(i) === undefined ? 'empty' : `with spoon ${match.get(i)+1}`}`).join(', ');
      const reserveHint = c < 6 ? range(4).every(j => match.get(j) !== undefined) ? 'An empty reserve cup can now join.' : 'Match A to D before adding reserve cups.' : '';
      parts.current.textContent = `${feedback ? `${feedback} ` : ''}Six spoons and ${words[c]} cups on the mat. ${p} ${p === 1 ? 'pair' : 'pairs'}. ${6-p} loose ${6-p === 1 ? 'spoon' : 'spoons'} and ${c-p} empty ${c-p === 1 ? 'cup' : 'cups'}. ${cupText}. ${reserveHint}`.trim();
      parts.equation.textContent = p === 6 ? '6 spoons = 6 cups' : p === c ? `${p} paired + ${6-p} left over = 6 spoons; more spoons than cups` : '';
    }
    function pair(i,j) {
      if (!legalPair(i,j)) return;
      match.pair(i,j);
      const nextSpoon = range(6).find(s => !match.has(s));
      const nextCup = range(6).find(c => onMat[c] && match.get(c) === undefined);
      if (nextSpoon !== undefined) spoonPick.value = String(nextSpoon);
      if (nextCup !== undefined) cupPick.value = String(nextCup);
      else if (range(4).every(c => match.get(c) !== undefined)) {
        const reserve = range(6).find(c => canBring(c));
        if (reserve !== undefined) cupPick.value = String(reserve);
      }
      render(true,`Spoon ${i+1} and cup ${letters[j]} make one pair.`); announce(parts);
    }
    function unpair(i) {
      if (!match.unpair(i)) return;
      render(true,`Spoon ${i+1} is back on the table.`); announce(parts);
    }
    function changeCup(i, kind) {
      if (kind === 'space' && onMat[i]) closer[i] = !closer[i];
      else if (kind === 'bring' && canBring(i)) { onMat[i] = true; closer[i] = false; }
      else if (kind === 'return' && canReturn(i)) onMat[i] = false;
      else return;
      render(true,kind === 'space' ? `Cup ${letters[i]} moved; its partner did not change.` : `Cup ${letters[i]} ${kind === 'bring' ? 'joined the mat' : 'returned to reserve'}.`); announce(parts);
    }
    const spoonMoves = spoons.map((g,i) => ({
      position: () => spoonPos(i),
      hit: p => {
        if (match.has(i)) return inBox(p,table) ? 'table' : undefined;
        const j = cups.findIndex((_,k) => legalPair(i,k) && near(p,cupPos(k),22));
        return j < 0 ? undefined : j;
      },
      draw: p => at(g,p), render: paint, commit: dest => dest === 'table' ? unpair(i) : pair(i,dest),
      cue: dest => dest === 'table' ? 'Release the spoon on the table to unmatch it.' : dest !== undefined ? `Release in cup ${letters[dest]}.`
        : match.has(i) ? 'Slide back to the spoon table to unmatch.' : 'Find an empty cup on the mat.',
    }));
    const cupMoves = cups.map(({g},i) => ({
      position: () => cupPos(i),
      hit: p => {
        if (onMat[i] && near(p,(closer[i] ? far : close)[i],23)) return 'space';
        if (canBring(i) && near(p,far[i],23)) return 'bring';
        if (canReturn(i) && near(p,reserve[i-4],23)) return 'return';
        return undefined;
      },
      draw: p => { at(g,p); const s = match.get(i); if (s !== undefined) at(spoons[s],inCup(p)); },
      render: paint, commit: dest => changeCup(i,dest),
      cue: dest => dest === 'space' ? `Release cup ${letters[i]} in its other spacing place.` : dest === 'bring' ? `Release ${letters[i]} on the mat.` : dest === 'return' ? `Release ${letters[i]} in reserve.`
        : onMat[i] ? 'Slide the cup by its letter to its other dashed place.' : canBring(i) ? `Slide ${letters[i]} into its spread place.` : 'Pair cups A through D before adding cups.',
    }));
    const tasks = new Map([...spoons.map((g,i) => [g,spoonMoves[i]]),...cups.map(({g},i) => [g,cupMoves[i]])]);
    dragFrom(parts,d,d.art,e => grabbed(e.target,d.art,tasks));
    function reset() {
      match.clear(); onMat = [true,true,true,true,false,false]; closer = Array(6).fill(false);
      spoonPick.value = cupPick.value = '0'; render();
    }
    reset();
    return () => { interrupt(d.frame); reset(); announce(parts,'Reset.'); };
  }

  function pairedRows(parts) {
    const d = diagram(parts.scene,'paired-button-rows',273);
    const match = matching();
    const x = i => 54+44*i;
    const yJo = 89, ySam = 161, shift = 76;
    const covers = {tail:[x(4)-17,yJo-22,76,44], label:[10,200,164,42]};
    const center = ([x,y,w,h]) => [x+w/2,y+h/2];
    const base = svg(d.art,'g',{});
    label(base,70,31,'Jo · 6 buttons');
    label(base,center(covers.label)[0],center(covers.label)[1]+5,'Sam · 4 buttons');
    target(base,[34,ySam-33,176,66]);
    const connectors = svg(d.art,'g',{});
    const jo = range(6).map(i => token(d.art,`Jo-${i+1}`,14));
    jo.forEach(({g},i) => at(g,[x(i),yJo]));
    const sam = svg(d.art,'g',{'data-row':'Sam'});
    rect(sam,[34,-33,176,66],{fill:'none','pointer-events':'all'});
    range(4).forEach(i => at(token(sam,`Sam-${i+1}`,14).g,[x(i),0]));
    const cover = svg(d.art,'g',{'data-cover':''});
    const coverShape = rect(cover,[-40,-33,80,66],{fill:surface,stroke:accent,'stroke-width':2});
    label(cover,0,6,'?',22);
    let aligned = false, covered = 'park';
    const align = action(parts,d,'align-sam','Line up Sam’s row',() => alignRow(true));
    const separate = action(parts,d,'separate-sam','Slide Sam’s row away',() => alignRow(false));
    const tail = action(parts,d,'cover-tail','Cover only Jo’s extras',() => coverAt('tail'));
    const name = action(parts,d,'cover-sam-label','Hide Sam’s count label',() => coverAt('label'));
    const lift = action(parts,d,'lift-cover','Lift the cover',() => coverAt('park'));
    function paint(moving = false) {
      placeObject(sam,[aligned ? 0 : shift,ySam],moving);
      connectors.replaceChildren();
      if (aligned) {
        for (const [s,j] of match.entries()) line(connectors,x(j),yJo+15,x(s),ySam-15,{'data-pair':s+1,'stroke-width':2});
        svg(connectors,'path',{d:`M ${x(4)-16} 55 V 48 H ${x(5)+16} V 55`,fill:'none',...stroke,'data-extras':''});
        label(connectors,252,40,'Jo’s extras',16);
        target(connectors,covers.label);
      }
      const box = covers[covered];
      cover.setAttribute('visibility',box ? 'visible' : 'hidden');
      if (box) {
        setAttributes(coverShape,{x:-box[2]/2,y:-box[3]/2,width:box[2],height:box[3]});
        at(cover,center(box));
      }
      cover.setAttribute('data-cover',covered);
    }
    function render(moving = false) {
      paint(moving);
      limit(align,aligned); limit(separate,!aligned); limit(tail,!aligned || covered === 'tail');
      limit(name,!aligned || covered === 'label'); limit(lift,covered === 'park');
      tail.setAttribute('aria-pressed',String(covered === 'tail'));
      name.setAttribute('aria-pressed',String(covered === 'label'));
      parts.setResetAvailable(aligned || covered !== 'park');
      parts.current.textContent = !aligned ? 'Jo has six buttons. Sam has four. Line up the starts of the two rows to match partners.'
        : covered === 'tail' ? 'Jo still has six. Only Jo’s two extra buttons are covered; the four showing match Sam’s four.'
          : covered === 'label' ? 'Jo has six. Sam’s count label is covered, not Sam’s buttons. Count Sam’s buttons, or find six minus the two extras.'
            : 'Jo has six. Sam has four. Four pairs line up. Only Jo’s last two buttons are inside the extras bracket.';
      parts.equation.textContent = !aligned ? '' : covered === 'label' ? '6 − 2 = □' : covered === 'tail' ? '6 − 2 = 4' : '6 − 4 = 2; 6 − 2 = 4';
    }
    function alignRow(next) {
      if (aligned === next) { announce(parts,next ? 'The rows already line up.' : 'The rows are already apart.'); return; }
      aligned = next; match.clear();
      if (next) range(4).forEach(i => match.pair(i,i));
      else covered = 'park';
      render(true); announce(parts);
    }
    function coverAt(next) {
      if (next === covered || !aligned && next !== 'park') return;
      covered = next; render(); announce(parts);
    }
    // Use the grabbed point within Sam’s row when judging alignment.
    grip(sam,e => ({press:xy(d.point(e)),x:aligned ? 0 : shift}),[d.frame],{
      preview(s,e,moved) {
        const legal = landing(s,e);
        if (moved) at(sam,[ui.clamp(s.x+xy(d.point(e))[0]-s.press[0],0,shift),ySam]);
        parts.describePreview(legal ? `Release to ${aligned ? 'move Sam’s row apart' : 'line up four pairs'}.` : 'Slide the whole row sideways.');
      },
      clear() { paint(); parts.describePreview(''); },
      finish(s,e,moved) { if (moved && landing(s,e)) alignRow(!aligned); return false; },
    });
    function landing(s,e) {
      const p = xy(d.point(e)), position = s.x + p[0] - s.press[0];
      return inBox(p,[12,ySam-26,296,52]) && Math.abs(position-(aligned ? shift : 0)) <= 22;
    }
    render();
    return () => { interrupt(d.frame); aligned = false; covered = 'park'; match.clear(); render(); announce(parts,'Reset.'); };
  }

  function cards(parts) {
    const d = diagram(parts.scene,'compare-cards',313);
    const slot = [[81,62],[239,62]], trackX = n => 20+(n-1)*29.5;
    const trackY = 271;
    const cardBox = ([x,y]) => [x-33,y-33,66,66];
    const bg = svg(d.art,'g',{});
    slot.forEach(([x,y],i) => {
      label(bg,x,21,i ? 'Right slot' : 'Left slot');
      target(bg,[x-38,y-33,76,66]);
    });
    label(bg,91,155,'Counting track');
    line(bg,trackX(1),trackY,trackX(10),trackY,{'stroke-width':2});
    range(10).forEach(i => {
      const x = trackX(i+1);
      line(bg,x,trackY-6,x,trackY+6);
      label(bg,x,trackY+26,String(i+1),16);
    });
    const guides = svg(d.art,'g',{}), cardLayer = svg(d.art,'g',{});
    const figures = [0,1].map(i => {
      const g = svg(cardLayer,'g',{'data-card':i});
      const face = rect(g,cardBox([0,0]),{fill:soft,stroke:accent,'stroke-width':2});
      if (i === 1) face.setAttribute('stroke-dasharray','4 2');
      return {g,number:label(g,0,7,'',22)};
    });
    let left = 0, equal = false, docked = [false,false];
    action(parts,d,'swap-cards','Swap left and right cards',swap);
    const cases = choices(parts,'Choose the pair of cards');
    const different = action(cases,d,'different-cards','Use 8 and 10',() => setPair(false));
    const same = action(cases,d,'equal-cards','Use two 8 cards',() => setPair(true));
    const align = [0,1].map(side => action(parts,d,`align-${side}`, '',() => dock(side === 0 ? left : 1-left)));
    const numeral = i => i === 0 || equal ? 8 : 10;
    const side = i => i === left ? 0 : 1;
    // Stagger the full-size cards so both grips are reachable, including when
    // two equal cards share a single x-coordinate on the counting track.
    const dockPos = i => [trackX(numeral(i)),(equal ? side(i) === 0 : numeral(i) === 8) ? 142 : 215];
    const pos = i => docked[i] ? dockPos(i) : slot[side(i)];
    function paint(moving = false) {
      guides.replaceChildren();
      figures.forEach(({g,number},i) => {
        const [x,y] = dockPos(i), [sx,sy] = slot[side(i)];
        target(guides,cardBox([x,y]));
        if (docked[i]) {
          line(guides,x,y+33,x,trackY,{stroke:accent,'stroke-dasharray':side(i) ? '4 3' : 'none'});
          label(guides,sx,sy+5,`${numeral(i)} ↘`,15);
        }
        placeObject(g,pos(i),moving); number.textContent = numeral(i);
        setAttributes(g,{'data-slot':side(i) ? 'R' : 'L','data-position':docked[i] ? 'track' : 'slot'});
      });
    }
    function render(moving = false) {
      paint(moving);
      different.setAttribute('aria-pressed',String(!equal)); same.setAttribute('aria-pressed',String(equal));
      parts.setResetAvailable(left !== 0 || equal || docked.some(Boolean));
      align.forEach((b,s) => {
        const i = s === 0 ? left : 1-left;
        b.textContent = `${docked[i] ? 'Return' : 'Align'} ${s ? 'right' : 'left'} ${numeral(i)} ${docked[i] ? 'to its slot' : 'on the track'}`;
      });
      const l = numeral(left), r = numeral(1-left), sign = l === r ? '=' : l < r ? '<' : '>';
      const reading = sign === '=' ? 'equals' : sign === '<' ? 'is less than' : 'is greater than';
      const aligned = docked.map((on,i) => on ? `${side(i) ? 'Right' : 'Left'} card at track position ${numeral(i)}.` : '').filter(Boolean).join(' ');
      parts.current.textContent = `Read left to right: ${words[l]} ${reading} ${words[r]}. ${aligned} ${equal ? 'Both 8s fit at the very same number.' : 'On the track, 8 always comes before 10.'}`;
      parts.equation.textContent = `${l} ${sign} ${r}`;
    }
    function changed(lead, moving = false) { render(moving); announce(parts,lead); }
    function swap() { left = 1-left; docked = [false,false]; changed('The cards switched slots.',true); }
    function dock(i) { docked[i] = !docked[i]; changed('',true); }
    function setPair(next) {
      if (equal === next) { announce(parts,'That pair is already in use.'); return; }
      equal = next; left = 0; docked = [false,false]; changed();
    }
    figures.forEach(({g},i) => drag(parts,d,g,{
      position: () => pos(i),
      hit: p => inBox(p,cardBox(slot[1-side(i)])) ? 'swap' : docked[i] && inBox(p,cardBox(slot[side(i)])) ? 'home'
        : !docked[i] && inBox(p,[trackX(numeral(i))-29,dockPos(i)[1]-33,58,trackY-dockPos(i)[1]+45])
          && !(equal && side(i) === 0 && inBox(p,cardBox(dockPos(1-i)))) ? 'align' : undefined,
      draw: p => at(g,p), render: paint, commit: dest => dest === 'swap' ? swap() : dock(i),
      cue: dest => dest === 'swap' ? 'Release to switch the left and right cards.' : dest === 'home' ? 'Release to return the card to its slot.'
        : dest === 'align' ? `Release to line up with ${numeral(i)} on the track.` : 'Slide across to swap, or to this card’s number on the track.',
    }));
    render();
    return () => { interrupt(d.frame); left = 0; equal = false; docked = [false,false]; changed('Reset.'); };
  }

  return {
    'count-object-route': {
      title: 'Count the same counters once each',
      instruction: 'Where should you stop? Tap or sweep over the counters, or use the counting buttons.',
      setup: objectRoute,
    },
    'rearrange-and-recount': {
      title: 'Rearrange seven, then add one',
      instruction: 'Does spreading the buttons change how many there are? Count them, then see what happens when H joins.',
      setup: rearrange,
    },
    'ten-column-count-path-number-path': {
      title: 'Follow the rows to 100',
      instruction: 'What comes after the right edge? Tap the outlined next cell or count with the buttons. Try whole rows: each row adds ten.',
      setup: parts => countPath(parts,false),
    },
    'ten-column-count-path-count-to-120': {
      title: 'Add sticks from 97 to 120',
      instruction: 'What happens when the tenth loose stick joins? Add a stick or tap the outlined next cell. Look for the new tie and where the count goes after 100.',
      setup: parts => countPath(parts,true),
    },
    'match-two-collections-spoons-and-cups': {
      title: 'Find a cup for each spoon',
      instruction: 'Are there enough cups for six spoons? Slide a spoon into an empty cup or use the named actions. Move a cup by its letter to change the spacing without changing its partner.',
      setup: spoonsAndCups,
    },
    'compare-card-order': {
      title: 'Switch the cards, read the comparison',
      instruction: 'Drag one card across to the other slot to switch them. Slide each card down to its matching number on the fixed track. Try two 8 cards: which track position do they share?',
      setup: cards,
    },
    'match-two-collections-paired-rows': {
      title: 'Line up the two button rows',
      instruction: 'How many buttons are extra in Jo’s row? Line up the starts of the rows. Then hide just Jo’s extras or hide Sam’s count and work it out.',
      setup: pairedRows,
    },
  };
}
