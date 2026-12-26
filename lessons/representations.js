(() => {
  'use strict';

  const alphabet = 'ABCDEFGHIJKL';
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const capitalize = text => text[0].toUpperCase() + text.slice(1);
  const toggleLetter = (left, index) => left ^ (1 << index);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function element(parent, tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, action, text) {
    const node = element(parent, 'button', `representation-${action}`, text);
    node.type = 'button';
    return node;
  }

  function svg(parent, tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    setAttributes(node, attributes);
    parent.append(node);
    return node;
  }

  function setAttributes(node, attributes) {
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  }

  const bounds = node => node.getBoundingClientRect();
  const contains = (rect, x, y) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  let active;
  const interruptedStarts = new WeakSet();
  const consumed = new Map();
  const clickRecord = event => ({press: [event.clientX, event.clientY]});
  function forgetSoon(id, record) {
    // A new pointerdown supersedes this record; compatibility clicks can be delayed.
    setTimeout(() => {
      if (consumed.get(id) === record) consumed.delete(id);
    }, 800);
  }

  function layoutMatches(session) {
    return session.nodes.every((node, i) => {
      const current = bounds(node);
      return ['x', 'y', 'width', 'height'].every(key => Math.abs(current[key] - session.rects[i][key]) < .5);
    });
  }

  function stop() {
    if (!active) return;
    const session = active;
    active = null; // Release may dispatch lostpointercapture; never cancel a later gesture.
    cancelAnimationFrame(session.frame);
    if (session.handle.hasPointerCapture(session.id)) session.handle.releasePointerCapture(session.id);
    session.clear();
  }

  function grip(handle, begin, nodes, gesture) {
    handle.classList.add('representation-grip');
    if (handle.namespaceURI === 'http://www.w3.org/2000/svg') {
      // Some touch browsers start panning an SVG even when its child has touch-action: none.
      // Keep a captured one-finger move on its grip. Taps and page gestures keep their defaults.
      handle.addEventListener('touchmove', event => {
        if (active?.handle === handle && event.touches.length === 1 && event.cancelable) event.preventDefault();
      }, {passive: false});
    }
    handle.addEventListener('pointerdown', event => {
      if (active || interruptedStarts.has(event) || !event.isPrimary || event.button !== 0) return;
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        return;
      }
      consumed.set(event.pointerId, clickRecord(event));
      const snapshot = begin(event);
      if (handle instanceof HTMLButtonElement) handle.focus({preventScroll: true});
      const session = active = {
        handle, id: event.pointerId, nodes, rects: nodes.map(bounds),
        x: event.clientX, y: event.clientY, moved: false,
        update: (e, moved) => gesture.preview(snapshot, e, moved),
        finish: (e, moved) => gesture.finish(snapshot, e, moved),
        clear: () => gesture.clear(snapshot),
      };
      function watch() {
        if (active !== session) return;
        if (!layoutMatches(session)) stop();
        else session.frame = requestAnimationFrame(watch);
      }
      session.frame = requestAnimationFrame(watch);
      session.update(event, false);
    });
  }

  function moved(event, session) {
    return session.moved ||= Math.hypot(event.clientX - session.x, event.clientY - session.y) >= 6;
  }

  function installPointerEvents() {
    window.addEventListener('pointerdown', event => {
      // Compatibility clicks can remap the pointer ID, so a new press supersedes
      // all released records, not just the one with the same ID.
      for (const [id, record] of consumed) {
        if (id === event.pointerId || record.release) consumed.delete(id);
      }
      if (active && active.id !== event.pointerId) {
        interruptedStarts.add(event);
        if (event.target.closest?.('.representation-grip')) consumed.set(event.pointerId, clickRecord(event));
        stop();
      }
    }, true);
    window.addEventListener('pointermove', event => {
      if (active?.id !== event.pointerId) return;
      if (!layoutMatches(active)) stop();
      else active.update(event, moved(event, active));
    }, true);
    window.addEventListener('pointerup', event => {
      const record = consumed.get(event.pointerId);
      if (record) {
        record.release = [event.clientX, event.clientY];
        forgetSoon(event.pointerId, record);
      }
      if (active?.id !== event.pointerId) return;
      const session = active;
      const validLayout = layoutMatches(session);
      stop();
      if (validLayout && session.finish(event, moved(event, session))) consumed.delete(event.pointerId);
    }, true);
    window.addEventListener('pointercancel', event => {
      const record = consumed.get(event.pointerId);
      if (record) forgetSoon(event.pointerId, record);
      if (active?.id === event.pointerId) stop();
    }, true);
    window.addEventListener('lostpointercapture', event => {
      if (active?.id === event.pointerId && active.handle === event.target) stop();
    }, true);
    window.addEventListener('click', event => {
      if (!event.detail && !event.pointerType) return; // Keyboard and assistive activation.
      for (const [id, record] of consumed) {
        if (!record.release) continue;
        const samePoint = ([x, y]) => Math.hypot(event.clientX - x, event.clientY - y) <= 3;
        if (event.pointerId !== id && !samePoint(record.release) && !samePoint(record.press)) continue;
        event.preventDefault();
        event.stopImmediatePropagation();
        consumed.delete(id);
        return;
      }
    }, true);
    window.addEventListener('keydown', event => {
      if (active && event.key === 'Escape') {
        event.preventDefault();
        stop();
      }
    }, true);
    for (const type of ['resize', 'orientationchange']) window.addEventListener(type, stop);
    for (const type of ['blur', 'pagehide']) window.addEventListener(type, () => {
      stop();
      if (type === 'pagehide') consumed.clear();
    });
    window.visualViewport?.addEventListener('resize', stop);
  }

  let serial = 0;

  function keepKeyboardFocus(panel, reset, open) {
    // Capture the origin before an example disables its own button. Some
    // browsers blur it immediately, others leave focus on the disabled button.
    let origin;
    panel.addEventListener('click', event => {
      const button = event.target.closest('button');
      origin = !event.detail && button === document.activeElement ? button : null;
    }, true);
    panel.addEventListener('click', () => {
      if (!origin?.disabled || panel.hidden) return;
      if (document.activeElement !== origin && document.activeElement !== document.body) return;
      const controls = [...panel.querySelectorAll('button, select')];
      const index = controls.indexOf(origin);
      const available = node => node !== reset && !node.disabled &&
        node.getAttribute('aria-disabled') !== 'true' && node.getClientRects().length;
      const next = origin === reset ? controls.find(available) :
        controls.slice(index + 1).find(available) || controls.slice(0, index).reverse().find(available);
      (next || (reset.disabled ? open : reset)).focus();
    });
  }

  function mount(marker, key, spec) {
    const root = document.createElement('div');
    root.className = 'representation';
    root.dataset.representationKey = key;
    // One press can change the action or move focus to its inverse.
    root.addEventListener('keydown', event => {
      if (event.repeat && event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
        event.preventDefault();
      }
    });
    const id = `representation-${++serial}`;
    const open = button(root, 'open', `Try: ${spec.title}`);
    open.setAttribute('aria-expanded', 'false');
    open.setAttribute('aria-controls', id);
    const panel = element(root, 'section', 'representation-panel');
    panel.id = id;
    panel.hidden = true;
    const heading = element(panel, 'h3', 'representation-title', spec.title);
    heading.id = `${id}-title`;
    panel.setAttribute('aria-labelledby', heading.id);
    const instruction = element(panel, 'p', 'representation-instruction', spec.instruction);
    instruction.id = `${id}-instruction`;
    panel.setAttribute('aria-describedby', instruction.id);
    const scene = element(panel, 'div', 'representation-scene');
    const preview = element(panel, 'p', 'representation-preview');
    preview.hidden = true;
    preview.setAttribute('aria-hidden', 'true'); // Only committed changes are announced.
    const committedLabel = element(panel, 'p', 'representation-committed-label', 'Before release');
    committedLabel.hidden = true;
    committedLabel.setAttribute('aria-hidden', 'true');
    const current = element(panel, 'p', 'representation-current');
    const equation = element(panel, 'p', 'representation-equation');
    const actions = element(panel, 'div', 'representation-actions');
    // Keep the controls next to the drawing. A longer explanation must not
    // put a different button under a learner's finger on the next press.
    if (!spec.feedbackFirst) preview.before(actions);
    const status = element(panel, 'p', 'visually-hidden representation-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    function describePreview(text) {
      const showing = Boolean(text);
      panel.classList.toggle('is-previewing', showing);
      committedLabel.hidden = !showing;
      preview.hidden = !showing;
      preview.textContent = showing ? `Preview: ${text}` : '';
    }
    const resetButton = document.createElement('button');
    resetButton.className = 'representation-reset';
    resetButton.type = 'button';
    resetButton.textContent = 'Reset';
    const reset = spec.setup({scene, describePreview, current, equation, actions, status,
      setResetAvailable(available) { resetButton.disabled = !available; },
    });
    resetButton.addEventListener('click', () => {
      if (panel.contains(active?.handle)) stop();
      reset();
    });
    if (!actions.childElementCount) equation.after(actions);
    actions.append(resetButton);
    keepKeyboardFocus(panel, resetButton, open);
    open.addEventListener('click', () => {
      if (!panel.hidden && panel.contains(active?.handle)) stop();
      if (panel.contains(document.activeElement)) open.focus({preventScroll: true});
      panel.hidden = !panel.hidden;
      open.setAttribute('aria-expanded', String(!panel.hidden));
    });
    marker.append(root);
  }

  function sevenSplits({scene, describePreview, current, equation, status, setResetAvailable}) {
    const mats = element(scene, 'div', 'representation-mats');
    const trays = ['Left', 'Right'].map(side => {
      const mat = element(mats, 'div', 'representation-mat');
      mat.dataset.side = side.toLowerCase();
      element(mat, 'strong', '', side);
      // Each letter keeps its own place on either mat. When a counter
      // crosses over, the next one must not slide into the vacated spot.
      const cells = element(mat, 'div', 'representation-counters');
      const slots = Array.from(alphabet.slice(0, 7), () => element(cells, 'span'));
      return {mat, slots};
    });
    const bond = element(scene, 'div', 'representation-bond');
    bond.setAttribute('aria-hidden', 'true');
    element(bond, 'strong', 'representation-whole', '7 altogether');
    const branches = svg(bond, 'svg', {viewBox: '0 0 100 24', preserveAspectRatio: 'none'});
    svg(branches, 'path', {d: 'M 25 24 L 50 0 L 75 24', 'vector-effect': 'non-scaling-stroke'});
    const counts = trays.map(() => element(bond, 'span', 'representation-part'));
    const initial = 3; // A and B are the low two bits.
    let left = initial;
    let crossing;
    function stopCrossing() {
      crossing?.cancel();
      crossing = undefined;
      setResetAvailable(left !== initial);
    }
    const sideOf = (state, i) => state & (1 << i) ? 0 : 1;
    const meaning = (l, r) => `${capitalize(words[l])} on the left, ${words[r]} on the right. Seven altogether.`;
    const counters = Array.from(alphabet.slice(0, 7), (letter, i) => {
      const counter = button(trays[sideOf(initial, i)].slots[i], 'counter', letter);
      counter.dataset.letter = letter;
      counter.addEventListener('click', () => move(i, true));
      const destination = event => trays.findIndex(({mat}) => contains(bounds(mat), event.clientX, event.clientY));
      grip(counter, event => ({from: sideOf(left, i), x: event.clientX, y: event.clientY,
        buttonBox: bounds(counter), matBox: bounds(mats)}), trays.map(({mat}) => mat), {
        preview({from, x, y, buttonBox, matBox}, event, moved) {
          const target = moved ? destination(event) : 1 - from;
          counter.classList.add('is-held');
          if (moved) {
            stopCrossing();
            // Translate the same button without changing drop geometry or capture.
            const dx = clamp(event.clientX - x, matBox.left - buttonBox.left, matBox.right - buttonBox.right);
            const dy = clamp(event.clientY - y, matBox.top - buttonBox.top, matBox.bottom - buttonBox.bottom);
            counter.style.setProperty('--pull-x', `${dx}px`);
            counter.style.setProperty('--pull-y', `${dy}px`);
          }
          trays.forEach(({mat}, s) => mat.classList.toggle('is-destination', target === s && s !== from));
          describePreview(target === 1 - from ? `${letter} to the ${trays[target].mat.dataset.side}.` : `No move for ${letter} here.`);
        },
        finish({from}, event, moved) {
          const target = destination(event);
          if (moved && target === 1 - from) move(i);
          // A tap uses the native click. Moving the node before click can retarget it
          // to the origin on WebKit.
          return !moved && target === from;
        },
        clear() {
          counter.classList.remove('is-held');
          counter.style.removeProperty('--pull-x');
          counter.style.removeProperty('--pull-y');
          trays.forEach(({mat}) => mat.classList.remove('is-destination'));
          describePreview('');
        },
      });
      return counter;
    });

    function render() {
      const focused = document.activeElement;
      counters.forEach((counter, i) => {
        const side = sideOf(left, i);
        const slot = trays[side].slots[i];
        if (counter.parentNode !== slot) slot.append(counter);
        counter.setAttribute('aria-label', `${counter.dataset.letter}, on the ${trays[side].mat.dataset.side}. Move to the ${trays[1 - side].mat.dataset.side}.`);
      });
      if (counters.includes(focused) && focused !== document.activeElement) focused.focus({preventScroll: true});
      const l = counters.reduce((count, _, i) => count + (1 - sideOf(left, i)), 0);
      const r = counters.length - l;
      setResetAvailable(left !== initial);
      counts[0].textContent = `Left: ${l}`;
      counts[1].textContent = `Right: ${r}`;
      current.textContent = meaning(l, r);
      equation.textContent = `7 = ${l} + ${r}`;
    }

    function move(i, animate = false) {
      if (scene.contains(active?.handle)) stop();
      const counter = counters[i];
      const before = bounds(counter);
      stopCrossing();
      left = toggleLetter(left, i);
      render();
      if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const after = bounds(counter);
        crossing = counter.animate([
          {transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)`, zIndex: 1},
          {transform: 'translate(0, 0)', zIndex: 1},
        ], {duration: 300, easing: 'ease-in-out'});
        const moving = crossing;
        setResetAvailable(true);
        moving.onfinish = () => {
          if (crossing === moving) stopCrossing();
        };
      }
      status.textContent = `${alphabet[i]} moved ${trays[sideOf(left, i)].mat.dataset.side}. ${current.textContent}`;
    }

    render();
    return () => {
      stopCrossing();
      left = initial;
      render();
      status.textContent = `Reset. ${current.textContent}`;
    };
  }

  function diagram(scene, kind, height) {
    const frame = element(scene, 'div', `representation-diagram representation-${kind}`);
    const art = svg(frame, 'svg', {viewBox: `0 0 320 ${height}`, 'aria-hidden': 'true'});
    const place = (node, x, y) => {
      node.style.setProperty('--grip-x', `${100 * x / 320}%`);
      node.style.setProperty('--grip-y', `${100 * y / height}%`);
    };
    const point = event => {
      const box = bounds(frame);
      return {
        x: (event.clientX - box.left) * 320 / box.width,
        y: (event.clientY - box.top) * height / box.height,
        scale: box.width / 320,
      };
    };
    return {frame, art, place, point};
  }

  function svgLabel(parent, x, y, text) {
    const label = svg(parent, 'text', {x, y});
    label.textContent = text;
    return label;
  }

  function dragTab(frame, title, cue) {
    const tab = element(frame, 'span', 'representation-tab', cue);
    tab.title = title;
    tab.setAttribute('aria-hidden', 'true'); // Equivalent named buttons sit below the diagram.
    return tab;
  }

  function redrawTab(tab, describePreview, text) {
    tab.classList.toggle('is-held', Boolean(text));
    describePreview(text);
  }

  function followTheTurn({scene, current, equation, actions, status, setResetAvailable}, addendsOnly = false) {
    const {art} = diagram(scene, 'turn-diagram', 208);
    const cx = 160, cy = 104, step = 38;
    const tray = svg(art, 'g', {class: 'representation-tray'});
    svg(tray, 'rect', {x: cx - 2 * step, y: cy - 1.5 * step, width: 4 * step, height: 3 * step,
      rx: 6, class: 'representation-tray-outline'});
    // Outline the same three dots throughout the turn so the original column is traceable.
    svg(tray, 'rect', {x: cx - 1.5 * step - 17, y: cy - step - 17, width: 34, height: 2 * step + 34,
      rx: 16, fill: 'none', stroke: 'var(--action-ink)', 'stroke-width': 2, 'stroke-dasharray': '5 3'});
    const labels = Array.from(alphabet, (letter, i) => {
      const x = cx + (i % 4 - 1.5) * step;
      const y = cy + (Math.floor(i / 4) - 1) * step;
      const dot = svg(tray, 'g', {transform: `translate(${x} ${y})`, 'data-letter': letter});
      svg(dot, 'circle', {r: 13, class: 'representation-turn-dot'});
      return svgLabel(dot, 0, 5, letter);
    });
    const turn = button(actions, 'turn', 'Turn the tray a quarter turn');
    let turned = false;
    let displayed = 0;
    let animation = 0;

    function draw(angle) {
      displayed = angle;
      tray.setAttribute('transform', `rotate(${angle} ${cx} ${cy})`);
      labels.forEach(label => label.setAttribute('transform', `rotate(${-angle})`));
    }

    function render() {
      turn.textContent = turned ? 'Turn the tray back' : 'Turn the tray a quarter turn';
      current.textContent = turned
        ? 'Four rows of three. The outlined dots now make the top row: I, E, A. A is at the top right.'
        : 'Three rows of four. Follow the outlined column down: A, E, I. A is at the top left.';
      const addends = turned ? '3 + 3 + 3 + 3' : '4 + 4 + 4';
      equation.textContent = addendsOnly ? `${addends} = 12` : `${addends} = 12.  3 × 4 = 4 × 3 = 12`;
      setResetAvailable(turned || Boolean(animation));
    }

    function commit(next, reset = false) {
      cancelAnimationFrame(animation);
      animation = 0;
      turned = next;
      const from = displayed;
      const to = turned ? 90 : 0;
      if (reset || from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        draw(to);
      } else {
        const start = performance.now();
        const duration = 400 * Math.abs(to - from) / 90;
        function advance(now) {
          const t = clamp((now - start) / duration, 0, 1);
          draw(from + (to - from) * t);
          animation = t < 1 ? requestAnimationFrame(advance) : 0;
          if (!animation) setResetAvailable(turned);
        }
        animation = requestAnimationFrame(advance);
      }
      render();
      status.textContent = `${reset ? 'Reset. ' : ''}${current.textContent} Still twelve dots.`;
    }
    turn.addEventListener('click', () => commit(!turned));
    draw(0);
    render();
    return () => commit(false, true);
  }

  function bracket(art, y) {
    const line = svg(art, 'path', {class: 'representation-bracket'});
    const label = svgLabel(art, 0, y + 19, '');
    return (from, to, text) => {
      line.setAttribute('d', `M ${from} ${y - 5} v 5 H ${to} v -5`);
      label.setAttribute('x', (from + to) / 2);
      label.textContent = text;
    };
  }

  function dividedDiagram({scene, describePreview, current, equation, actions, status, setResetAvailable}, kind) {
    const meter = kind === 'meter';
    const tiled = kind === 'tiles';
    const guideStart = 24, unit = tiled ? 68 : 34;
    const boundaryAt = k => guideStart + unit * k;
    const initial = meter || tiled ? 1 : 5;
    const whole = meter ? 5 : tiled ? 4 : 8;
    const max = whole - 1;
    const tabY = 31, top = 56, bottom = meter ? 91 : tiled ? top + 3 * unit : 208;
    const {frame, art, place, point} = diagram(scene, meter ? 'meter-diagram' : 'array-diagram', bottom + (meter ? 76 : 41));
    if (meter) svg(art, 'rect', {x: guideStart, y: top, width: 8 * unit, height: bottom - top, class: 'representation-unfilled'});
    const regions = ['left', 'right'].map(side => svg(art, 'rect', {
      y: top, height: bottom - top, class: `representation-piece representation-piece-${side}`,
    }));
    const divider = svg(art, 'line', {y1: tabY, y2: bottom + 6, class: 'representation-divider'});
    if (meter) {
      for (let k = 0; k <= 8; k++) {
        svg(art, 'line', {x1: boundaryAt(k), x2: boundaryAt(k), y1: top, y2: bottom + 6, class: 'representation-tick'});
      }
      svgLabel(art, guideStart, bottom + 25, '0 m');
      svgLabel(art, boundaryAt(5), bottom + 25, '5/8 m');
      svgLabel(art, boundaryAt(8), bottom + 25, '1 m');
    } else if (tiled) {
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          svg(art, 'rect', {x: boundaryAt(col), y: top + row * unit, width: unit, height: unit,
            fill: 'none', stroke: 'var(--ink)', 'data-tile': row * 4 + col});
        }
      }
    } else {
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 8; col++) {
          svg(art, 'circle', {class: 'representation-array-dot', cx: boundaryAt(col + .5),
            cy: top + (bottom - top) * (row + .5) / 7, r: 5.5});
        }
      }
    }
    const brackets = [bracket(art, bottom + (meter ? 48 : 18)), bracket(art, bottom + (meter ? 48 : 18))];
    const tab = dragTab(frame, meter ? 'Slide the cut left or right' : 'Slide the divider left or right', '↔');
    const unitName = meter ? 'eighth' : 'column';
    const less = button(actions, 'less', `One ${unitName} left`);
    const more = button(actions, 'more', `One ${unitName} right`);
    let cut = initial;

    function draw(k) {
      const r = whole - k;
      setAttributes(regions[0], {x: guideStart, width: k * unit});
      setAttributes(regions[1], {x: boundaryAt(k), width: r * unit});
      setAttributes(divider, {x1: boundaryAt(k), x2: boundaryAt(k)});
      brackets[0](guideStart, boundaryAt(k), meter ? `${k}/8` : String(k));
      brackets[1](boundaryAt(k), boundaryAt(whole), meter ? `${r}/8` : String(r));
      place(tab, boundaryAt(k), tabY);
    }

    function render() {
      const r = whole - cut;
      draw(cut);
      frame.dataset.cut = String(cut);
      setResetAvailable(cut !== initial);
      less.disabled = cut === 1;
      more.disabled = cut === max;
      if (tiled) {
        current.textContent = `The left rectangle is 3 cm by ${cut} cm. The right rectangle is 3 cm by ${r} cm. Each tile covers one square centimeter.`;
        equation.textContent = `${3 * cut} cm² + ${3 * r} cm² = 12 cm²`;
        return;
      }
      current.textContent = meter
        ? `Left piece: ${cut}/8 m. Right piece: ${r}/8 m. The ribbon ends at 5/8 m on the one-meter guide.`
        : `Left: ${cut} ${cut === 1 ? 'column' : 'columns'}, ${7 * cut} dots. Right: ${r} ${r === 1 ? 'column' : 'columns'}, ${7 * r} dots. Seven rows and 56 dots altogether.`;
      equation.textContent = meter
        ? `5/8 = ${cut}/8 + ${r}/8`
        : `7 × 8 = (7 × ${cut}) + (7 × ${r}) = ${7 * cut} + ${7 * r} = 56`;
    }

    function commit(next, reset = false) {
      if (!reset && (next < 1 || next > max || next === cut)) return;
      cut = next;
      render();
      const r = whole - cut;
      const result = meter
        ? `${cut === 1 ? 'One eighth' : `${capitalize(words[cut])} eighths`} of a meter on the left, ${words[r]} ${r === 1 ? 'eighth' : 'eighths'} on the right. The ribbon still ends at five eighths of a meter.`
        : current.textContent;
      status.textContent = `${reset ? 'Reset. ' : ''}${result}`;
    }

    function nearest(origin, event) {
      const {x, y, scale} = point(event);
      if (x < guideStart || x > boundaryAt(whole) || y < Math.min(0, tabY - 24 / scale) || y > bottom + 6) return null;
      // Preserve the grab offset so picking up the projecting edge doesn't shift the cut.
      return clamp(Math.round((x - origin.offset - guideStart) / unit), 1, max);
    }
    grip(tab, event => ({cut, offset: point(event).x - boundaryAt(cut)}), [frame], {
      preview(origin, event, moved) {
        const k = moved ? nearest(origin, event) : origin.cut;
        draw(k ?? origin.cut);
        redrawTab(tab, describePreview, k === null ? 'Outside the track; no move.' : meter
          ? `${k}/8 m on the left and ${(whole - k)}/8 m on the right.`
          : `${k} ${k === 1 ? 'column' : 'columns'} on the left and ${whole - k} ${whole - k === 1 ? 'column' : 'columns'} on the right.`);
      },
      finish(origin, event, moved) {
        const k = moved ? nearest(origin, event) : null;
        if (k !== null) commit(k);
      },
      clear() {
        draw(cut);
        redrawTab(tab, describePreview, '');
      },
    });
    function nudge(step) {
      if (frame.contains(active?.handle)) stop();
      commit(cut + step);
    }
    less.addEventListener('click', () => nudge(-1));
    more.addEventListener('click', () => nudge(1));
    render();
    return () => commit(initial, true);
  }

  const specs = {
    'seven-splits': {
      title: 'Move one of seven buttons',
      instruction: 'If C crosses the ribbon, what happens to each side? How could you get the first split back? Drag a letter across and let go, or tap it to move it.',
      setup: sevenSplits,
    },
    'follow-the-turn': {
      title: 'Follow the turn',
      instruction: 'Where will the left column go when the tray turns? Follow A, E and I. Count the rows before and after.',
      setup: followTheTurn,
    },
    'split-at-a-column': {
      title: 'Split at a column',
      instruction: 'On the wider tray, what moves from one partial product to the other when the divider moves one column? Drag the ↔ tab along the tray, or use the buttons below.',
      setup: parts => dividedDiagram(parts, 'dots'),
    },
    'move-the-cut': {
      title: 'Move the cut',
      instruction: 'Slide the cut one eighth to the right. Which piece gets longer? Where does the ribbon still end? Slide the ↔ tab along the ribbon, or use the buttons below.',
      setup: parts => dividedDiagram(parts, 'meter'),
    },
  };

  const views = new Map();
  const ui = Object.freeze({
    element, button, svg, setAttributes, diagram, svgLabel, dragTab, grip, redrawTab, bounds, contains, clamp,
    followTheTurn, dividedDiagram,
    interrupt(frame) {
      if (frame.contains(active?.handle)) stop();
    },
  });

  async function loadSpec(key) {
    if (Object.hasOwn(specs, key)) return specs[key];
    const match = /^([a-z]+(?:-[a-z]+)*)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(key);
    if (!match) return null;
    const [, family, example] = match;
    if (!views.has(family)) {
      views.set(family, import(`./representations/${family}.js`).then(module => module.specifications(ui)));
    }
    const examples = await views.get(family);
    return Object.hasOwn(examples, example) ? examples[example] : null;
  }

  function installLinkReturn(mountsReady) {
    const links = [...document.querySelectorAll('main a[href]')];
    function remember(position) {
      const state = {...history.state};
      if (position) {
        // Share the existing one-shot entry with links below the activities.
        state.figureReturn = position;
        // Supply the native disclosure state even if a toggle event is still queued.
        state.openDisclosures = [...document.querySelectorAll('main details[id][open]')].map(item => item.id);
      } else delete state.figureReturn;
      try {
        history.replaceState(state, '');
      } catch {
        // History state is optional; keep the browser's native navigation.
      }
    }

    window.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      const index = links.indexOf(link);
      if (index < 0 || link.hasAttribute('download')) return;
      const target = link.target || document.querySelector('base[target]')?.target;
      if (target && target.toLowerCase() !== '_self') return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.protocol !== location.protocol) return;
      // Late Try controls can push the Keep reading link below the viewport on Back.
      const reading = link.matches('main > section:not([id]) a') && url.pathname.endsWith('.html')
        && url.pathname !== location.pathname && url.hash !== '';
      if (!reading && !url.pathname.endsWith('.svg')) return;
      // Index disambiguates repeated links. Check the destination again on return.
      remember({page: location.href, href: link.href, index, top: bounds(link).top, y: scrollY});
    });

    const visit = history.state?.figureReturn;
    const link = links[visit?.index];
    const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
      && visit?.page === location.href && link?.href === visit.href && Number.isFinite(visit.top);
    const pending = new AbortController();
    const cancel = () => pending.abort();
    const options = {capture: true, passive: true, signal: pending.signal};
    if (returning) {
      for (const type of ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'keydown', 'click', 'input']) {
        window.addEventListener(type, event => { if (event.isTrusted) cancel(); }, options);
      }
      window.addEventListener('pointermove', event => { if (event.isTrusted && event.buttons) cancel(); }, options);
      for (const type of ['hashchange', 'pagehide', 'blur', 'resize']) {
        window.addEventListener(type, cancel, options);
      }
      document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); }, options);
      window.navigation?.addEventListener('navigate', event => {
        // Disclosure saves and our own stamp cleanup replace state in place.
        if (event.navigationType === 'replace' && event.destination.sameDocument && event.destination.url === visit.page) return;
        cancel();
      }, options);
      // A late mount can move Chromium's scroll anchor while the link stays
      // still. Suppress that scroll so a scrollbar drag remains recognizable.
      const style = document.scrollingElement?.style;
      if (style && 'overflowAnchor' in style) {
        const value = style.getPropertyValue('overflow-anchor');
        const priority = style.getPropertyPriority('overflow-anchor');
        pending.signal.addEventListener('abort', () => {
          style.setProperty('overflow-anchor', value, priority);
        }, {once: true});
        style.setProperty('overflow-anchor', 'none', 'important');
      }
    }
    window.addEventListener('pageshow', async event => {
      const stamp = history.state?.figureReturn;
      if (stamp) remember(null); // One shot, including bfcache and reload.
      if (!returning || pending.signal.aborted) return;
      if (event.persisted || document.hidden || stamp?.page !== visit.page || stamp.href !== visit.href
          || stamp.index !== visit.index || stamp.top !== visit.top || stamp.y !== visit.y) {
        cancel();
        return;
      }

      let frame, earlyFrames = 0, settledFrames = 0, quietFrames = 0, layoutReady = false;
      const nativeFrames = 4;
      const entry = window.navigation?.currentEntry;
      const historyLength = history.length;
      const root = document.scrollingElement;
      const deadline = performance.now() + 2000;
      // This only abandons a slow/hidden return; all corrections happen in frames.
      const expiry = setTimeout(cancel, 2000);
      pending.signal.addEventListener('abort', () => {
        cancelAnimationFrame(frame);
        clearTimeout(expiry);
      }, {once: true});

      let fragment;
      try { fragment = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {
        // An invalid fragment has no element destination.
      }
      const near = (a, b) => Math.abs(a - b) < 1.5; // Allow CSS-pixel rounding.
      function measure() {
        const limit = Math.max(0, root.scrollHeight - root.clientHeight);
        const paddingTop = getComputedStyle(root).scrollPaddingTop;
        const padding = (parseFloat(paddingTop) || 0) * (paddingTop.endsWith('%') ? root.clientHeight / 100 : 1);
        const fragmentTop = fragment && bounds(fragment).top - (parseFloat(getComputedStyle(fragment).scrollMarginTop) || 0) - padding;
        const linkTop = bounds(link).top;
        const y = scrollY;
        return {y, top: y + linkTop, limit, fragmentY: fragment ? clamp(y + fragmentTop, 0, limit) : 0};
      }
      let last = measure();
      function current() {
        return !pending.signal.aborted && performance.now() < deadline && !document.hidden
          && location.href === visit.page && history.length === historyLength
          && (!entry || entry.key === window.navigation.currentEntry?.key)
          && link.isConnected && link.href === visit.href && link.closest('main');
      }
      function observe() {
        if (!current()) {
          cancel();
          return;
        }
        const next = measure();
        const sameLayout = near(next.top, last.top) && near(next.limit, last.limit) && near(next.fragmentY, last.fragmentY);
        const moved = next.y !== last.y;
        // Native traversal may apply both its saved offset and the URL fragment,
        // even after an initial correct frame. A bare scroll to any other offset
        // can be a scrollbar drag (which need not deliver a DOM pointer event).
        const goal = clamp(next.top - visit.top, 0, next.limit);
        // WebKit can restore the old document's clamped offset in the same frame
        // that a late panel increases the scroll range. That offset was native
        // at the previous height, even though it is no longer the bottom.
        const restoredAtPreviousLimit = visit.y > last.limit && last.limit < next.limit && near(next.y, last.limit);
        const native = earlyFrames < nativeFrames && (restoredAtPreviousLimit ||
          [next.fragmentY, last.fragmentY, clamp(visit.y, 0, next.limit), goal].some(y => near(next.y, y)));
        const anchored = !sameLayout && (near(next.y - last.y, next.top - last.top)
          || near(next.y, clamp(last.y, 0, next.limit)) || near(next.y, next.fragmentY));
        last = next;
        if (moved && !native && !anchored) {
          cancel();
          return;
        }
        if (moved || !sameLayout) quietFrames = 0;
        return goal;
      }
      window.addEventListener('scroll', observe, {passive: true, signal: pending.signal});
      // Initial traversal can dispatch popstate after pageshow. By the first
      // render, a further popstate means we are leaving this return attempt.
      window.addEventListener('popstate', () => { if (earlyFrames) cancel(); }, options);

      function settle() {
        frame = undefined;
        const goal = observe();
        if (goal === undefined) return;
        earlyFrames++;
        if (layoutReady) {
          if (!link.getClientRects().length) {
            cancel();
            return;
          }
          if (!near(last.y, goal)) {
            window.scrollBy({top: goal - last.y, behavior: 'instant'});
            last = measure(); // Do not mistake our queued scroll event for input.
            quietFrames = 0;
          } else quietFrames++;
          if (++settledFrames >= 8 || quietFrames >= nativeFrames) {
            cancel();
            return;
          }
        }
        if (layoutReady || earlyFrames < nativeFrames) frame = requestAnimationFrame(settle);
      }
      frame = requestAnimationFrame(settle);
      await mountsReady;
      await document.fonts.ready;
      if (!current()) {
        cancel();
        return;
      }
      layoutReady = true;
      if (frame === undefined) frame = requestAnimationFrame(settle);
    });
  }

  const markers = document.querySelectorAll('[data-representation]');
  if (markers.length) installPointerEvents();

  function tryMount(marker, key, spec) {
    if (!spec) return;
    try {
      mount(marker, key, spec);
    } catch (error) {
      console.error(`Could not mount representation: ${key}`, error);
    }
  }

  const mounts = [];
  for (const marker of markers) {
    const keys = marker.dataset.representation.split(' ');
    if (keys.every(key => Object.hasOwn(specs, key))) {
      for (const key of keys) tryMount(marker, key, specs[key]);
    } else {
      // Fetch independent families together and keep the authored passage order.
      mounts.push(Promise.allSettled(keys.map(loadSpec)).then(results => {
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') tryMount(marker, keys[index], result.value);
          else console.error(`Could not load representation: ${keys[index]}`, result.reason);
        });
      }));
    }
  }
  if (markers.length) installLinkReturn(Promise.all(mounts));
})();
