export function specifications(ui) {
  const {element, button, svg, svgLabel, diagram} = ui;
  const ink = 'var(--ink)', soft = 'var(--soft)', paper = 'var(--surface)', action = 'var(--action-ink)';
  const area = (x, y, w, h) => ({x, y, w, h});
  const seq = n => Array.from({length: n}, (_, i) => i);
  const integer = n => n.toLocaleString('en-US');
  const groups = n => `${n} ${n === 1 ? 'group' : 'groups'}`;
  const rect = (parent, {x, y, w, h}, attrs = {}) => svg(parent, 'rect', {
    x, y, width: w, height: h, fill: paper, stroke: ink, 'stroke-width': 1,
    'vector-effect': 'non-scaling-stroke', ...attrs,
  });
  const line = (parent, x1, y1, x2, y2, attrs = {}) => svg(parent, 'line', {
    x1, y1, x2, y2, stroke: ink, 'vector-effect': 'non-scaling-stroke', ...attrs,
  });
  const dot = (parent, cx, cy, r, attrs = {}) => svg(parent, 'circle', {cx, cy, r, fill: ink, ...attrs});
  function label(parent, x, y, text, size = 16, anchor = 'middle') {
    const node = svgLabel(parent, x, y, text);
    node.style.fontSize = `${size}px`;
    node.style.textAnchor = anchor;
    return node;
  }
  function table(scene, caption, titles, after) {
    const scroll = element(scene, 'div', 'table-scroll');
    if (after) after.after(scroll); // A growing ledger should not push the move buttons down.
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', caption);
    const grid = element(scroll, 'table');
    element(grid, 'caption', '', caption);
    const head = element(element(grid, 'thead'), 'tr');
    titles.forEach(title => element(head, 'th', '', title).scope = 'col');
    const body = element(grid, 'tbody');
    return rows => {
      body.replaceChildren();
      rows.forEach(row => {
        const tr = element(body, 'tr');
        row.forEach(value => element(tr, 'td', '', String(value)));
      });
    };
  }

  // Keep identified boxes or people continuous when a committed action interrupts motion.
  function movement(art, selector, key, setResetAvailable) {
    let dirty = false;
    const pending = new Set();
    const sync = () => setResetAvailable?.(dirty || pending.size > 0);
    return function drawChanged(draw, animate, changed) {
      const scale = art.getBoundingClientRect().width / 320;
      const nodes = () => [...art.querySelectorAll(selector)];
      const prior = animate && scale && !matchMedia('(prefers-reduced-motion: reduce)').matches ?
        new Map(nodes().map(node => [node.dataset[key], node.getBoundingClientRect()])) : null;
      pending.forEach(a => a.cancel()); pending.clear();
      draw();
      if (prior) for (const node of nodes()) {
        const from = prior.get(node.dataset[key]);
        if (!from) continue;
        const to = node.getBoundingClientRect(), x = (from.x - to.x) / scale, y = (from.y - to.y) / scale;
        if (Math.hypot(x, y) < 1) continue;
        const a = node.animate([{translate: `${x}px ${y}px`}, {translate: '0px 0px'}], {duration: 360, easing: 'ease-in-out'});
        pending.add(a);
        a.onfinish = () => { pending.delete(a); sync(); };
      }
      dirty = changed; sync();
    };
  }

  function groupLedger({scene, current, equation, actions, status, setResetAvailable}) {
    const {art} = diagram(scene, 'division-ledger', 315);
    const relocate = movement(art, '[data-group]', 'group', setResetAvailable);
    const available = area(6, 26, 308, 118), credited = area(6, 188, 308, 118);
    const total = 21, perGroup = 4;
    const count = batches => batches.reduce((a, b) => a + b, 0);
    let batches = [];
    const writeRows = table(scene, 'Removal ledger', ['Groups moved', 'Items moved', 'Groups so far', 'Items left'], actions);
    const names = [1, 10, 20];
    const moves = names.map(n => button(actions, 'credit', `Credit ${groups(n)} (${n * perGroup} items)`));
    const undo = button(actions, 'undo', 'Undo last batch');

    function draw(state) {
      art.replaceChildren();
      const n = count(state), newest = n - (state.at(-1) ?? 0);
      label(art, 160, 19, `Available · ${groups(total - n)}`);
      label(art, 160, 179, `Credited · ${groups(n)}`);
      rect(art, available, {rx: 5, 'stroke-dasharray': '4 3'});
      rect(art, credited, {rx: 5, fill: soft});
      for (const i of seq(total)) {
        const lane = i < n ? credited : available;
        const x = lane.x + 6 + (i % 7) * 43;
        const y = lane.y + 5 + Math.floor(i / 7) * 37;
        const box = svg(art, 'g', {'data-group': i + 1, 'data-lane': i < n ? 'credited' : 'available'});
        rect(box, area(x, y, 37, 32), {
          rx: 3, fill: i < n ? soft : paper,
          'stroke-dasharray': i >= n ? '3 2' : 'none',
        });
        label(box, x + 18.5, y + 14, i + 1, 14);
        for (const j of seq(perGroup)) dot(box, x + 7 + j * 7.7, y + 22, 2.15, {'data-item': `${i + 1}.${j + 1}`});
        if (i >= newest && i < n) line(box, x + 4, y + 28, x + 33, y + 28, {'stroke-width': 2});
      }
    }
    function render(prefix = '', animate = false) {
      relocate(() => draw(batches), animate, batches.length > 0);
      const n = count(batches), left = total - n;
      let running = 0;
      writeRows(batches.map(step => [step, step * perGroup, running += step, (total - running) * perGroup]));
      const focused = document.activeElement;
      moves.forEach((move, i) => { move.disabled = names[i] > left; });
      undo.disabled = !batches.length;
      if (moves.includes(focused) && focused.disabled) (moves.find(move => !move.disabled) || undo).focus({preventScroll: true});
      if (focused === undo && undo.disabled) moves[0].focus({preventScroll: true});
      current.textContent = `${groups(n)} credited; ${left * perGroup} items left. ${left ?
        `The check works, but ${groups(left)} of four still ${left === 1 ? 'fits' : 'fit'}.` : 'No group of four left to make: 21 R0.'}`;
      equation.textContent = `4 × ${n} + ${left * perGroup} = 84`;
      if (prefix) status.textContent = `${prefix} ${current.textContent}`;
    }
    names.forEach((n, i) => moves[i].addEventListener('click', () => {
      if (n > total - count(batches)) return;
      batches.push(n);
      render(`Credited ${groups(n)} of four (${n * perGroup} items).`, true);
    }));
    undo.addEventListener('click', () => {
      if (!batches.length) return;
      render(`Returned the last ${groups(batches.pop())} to Available.`, true);
    });
    render();
    return () => { batches = []; render('Reset.'); };
  }

  function placeShares({scene, current, equation, actions, status, setResetAvailable}) {
    const {art} = diagram(scene, 'division-places', 393);
    const record = element(current.parentElement, 'div', 'representation-share-record');
    actions.before(record);
    record.setAttribute('role', 'group');
    record.setAttribute('aria-label', 'Place-aligned division record');
    const {art: written} = diagram(record, 'division-written-places', 179);
    const recordText = element(record, 'p', 'visually-hidden');
    const boardText = element(scene, 'p', 'visually-hidden');
    const people = 6;
    const original = {thousands: [], hundredsIn: false, hundreds: 0, tensIn: false, zero: false, rods: [], onesIn: false, ones: 0};
    let state = original;
    const history = [];
    const bankY = 184, size = 11;
    art.setAttribute('viewBox', `0 ${bankY} 320 393`);
    const cols = [area(2,bankY,71,176), area(76,bankY,74,176), area(153,bankY,71,176), area(227,bankY,87,176)];
    const centers = [141,184,227,270];
    const shares = area(6,367,308,206);
    const banks = ['Thousands', 'Hundreds', 'Tens', 'Ones'];
    const parents = ['K1', 'K2'];
    const rods = ['A', 'B', 'C'];
    const pieces = (parent, n) => seq(n).map(i => `${parent}.${i + 1}`);
    const hIds = [...parents.flatMap(id => pieces(id, 10)), ...pieces('H', 4)];
    const oIds = [...rods.flatMap(id => pieces(id, 10)), ...pieces('O', 6)];
    const wait = {'stroke-dasharray': '2 2', stroke: 'var(--muted)', 'stroke-width': 1.5};
    const bankCounts = s => ({
      k: 2 - s.thousands.length,
      h: s.thousands.length * 10 + (s.hundredsIn ? 4 : 0) - people * s.hundreds,
      t: 3 - s.rods.length,
      o: s.rods.length * 10 + (s.onesIn ? 6 : 0) - people * s.ones,
    });

    function nextMove(s) {
      const move = (name, change) => ({name, next: {...s, ...change}});
      const sealed = parents.find(id => !s.thousands.includes(id));
      if (sealed) return move(`Open thousand ${sealed}`, {thousands: [...s.thousands,sealed]});
      if (!s.hundredsIn) return move('Bring in 4 original hundreds', {hundredsIn:true});
      if (!s.hundreds) return move('Share 24 hundreds equally', {hundreds:4});
      if (!s.tensIn) return move('Bring in 3 tens', {tensIn:true});
      if (!s.zero) return move('Write 0 above the 3', {zero:true});
      const closed = rods.find(id => !s.rods.includes(id));
      if (closed) return move(`Open rod ${closed} into 10 ones`, {rods:[...s.rods,closed]});
      if (!s.onesIn) return move('Bring in 6 original ones', {onesIn:true});
      if (!s.ones) return move('Share 36 ones equally', {ones:6});
      return null;
    }

    let figures = new Map(), shown;
    function tile(parent, id, x, y, placeName, waiting = false, packed = false) {
      const source = id.split('.')[0], traded = source !== 'H' && source !== 'O';
      const g = svg(parent, 'g', {transform:`translate(${x} ${y})`, 'data-waiting':String(waiting),
        ...(packed ? {'data-contained-unit':id} : {'data-unit':id,'data-place':placeName})});
      figures.set(id,{x,y,g});
      rect(g, area(0,0,size,size), {...(waiting ? wait : {}),fill:traded || waiting ? soft : paper});
      if (traded) {
        if (!packed) rect(g,area(1.6,1.6,size-3.2,size-3.2),{fill:'none','stroke-width':.55});
        label(g,size/2,8.2,source.replace('K',''),8);
      } else {
        dot(g, size / 2, size / 2, 2.25);
      }
    }
    function drawRecord(s) {
      written.replaceChildren();
      rect(written,area(6,4,308,173),{rx:5});
      label(written,17,25,'Place',13,'start');
      ['Thou.','Hund.','Tens','Ones'].forEach((name,i) => label(written,centers[i],25,name,13));
      label(written,17,47,'Per share',13,'start');
      const digit = (i,y,text,key) => {
        const node = label(written,centers[i],y,text,17);
        if (key) node.setAttribute('data-record',key);
      };
      if (s.hundreds) digit(1,47,'4','hundreds-quotient');
      if (s.zero) {
        rect(written,area(215,30,24,22),{fill:soft,stroke:action,rx:4});
        digit(2,47,'0','tens-quotient');
      }
      if (s.ones) digit(3,47,'6','ones-quotient');
      line(written,126,53,288,53);
      label(written,108,69,'6 )',17);
      ['2','4','3','6'].forEach((n,i) => digit(i,69,n));
      if (s.hundreds) {
        label(written,126,88,'−',16); digit(0,88,'2'); digit(1,88,'4');
        line(written,128,92,197,92);
        digit(1,107,'0','hundreds-left');
        if (s.tensIn) digit(2,107,'3','tens-available');
      }
      if (s.zero) {
        label(written,209,125,'−',16); digit(2,125,'0','tens-used');
        line(written,213,129,241,129);
      }
      if (s.onesIn) {
        digit(2,144,'3'); digit(3,144,'6','ones-available');
      }
      if (s.ones) {
        label(written,209,160,'−',16); digit(2,160,'3'); digit(3,160,'6');
        line(written,218,163,284,163);
        label(written,17,171,'Left over',13,'start');
        digit(3,174,'0','remainder');
      }
      recordText.textContent = '2,436 divided by 6. Per share: '
        + (s.hundreds ? `4 hundreds${s.zero ? ', 0 tens' : ''}${s.ones ? ', 6 ones' : ''}.` : 'no digits written yet.')
        + (s.hundreds ? ' Subtract 24 hundreds; 0 hundreds left.' : '')
        + (s.tensIn ? ' Bring down 3: the line 03 means 3 tens.' : '')
        + (s.zero ? ' The quotient zero is above the 3. Subtract 0 tens; 3 tens remain.' : '')
        + (s.onesIn ? ' The line 36 means 36 ones to share.' : '')
        + (s.ones ? ' Subtract 36 ones; remainder 0.' : '');
    }
    function draw(s) {
      art.replaceChildren();
      figures = new Map();
      cols.forEach((c,i) => {
        rect(art,c,{rx:4});
        label(art,c.x+c.w/2,bankY+17,banks[i],12);
      });
      rect(art,shares,{rx:5,fill:soft});
      label(art,18,384,'Share',12,'start');
      label(art,101,384,'Hundreds',13);
      label(art,163,384,'Tens',13);
      label(art,247,384,'Ones',13);
      // Backdrops paint below the units, so a moving tile stays visible between rows.
      for (const i of seq(people)) rect(art,area(12,392+i*29,296,26),{rx:4,stroke:'none'});
      parents.forEach((id,i) => {
        if (s.thousands.includes(id)) return;
        const x = 9, y = bankY+36+i*52;
        const g = svg(art,'g',{'data-unit':id,'data-place':'bank-thousands'});
        figures.set(id,{x,y,g});
        pieces(id,10).forEach((child,j) => tile(g,child,x+j%5*size,y+Math.floor(j/5)*size,'',false,true));
        label(g,x+27.5,y+39,id,13);
      });
      hIds.forEach((id,i) => {
        const source = id.split('.')[0];
        if (i < s.hundreds*people || source !== 'H' && !s.thousands.includes(source)) return;
        const waiting = source === 'H' && !s.hundredsIn;
        tile(art,id,79+i%4*16,bankY+(waiting ? 143 : 32+Math.floor(i/4)*17),'bank-hundreds',waiting);
      });
      if (!s.hundredsIn) label(art,110,bankY+168,'4 waiting',12);
      rods.forEach((id,i) => {
        if (s.rods.includes(id)) return;
        const x = 162+i*20, y = bankY+(s.tensIn ? 37 : 48);
        const g = svg(art,'g',{'data-unit':id,'data-place':'bank-tens','data-waiting':String(!s.tensIn)});
        figures.set(id,{x,y,g});
        pieces(id,10).forEach((child,j) => tile(g,child,x,y+j*size,'',!s.tensIn,true));
        label(g,x+size/2,y-5,id,13);
      });
      if (!s.tensIn) label(art,188,bankY+172,'3 waiting',12);
      oIds.forEach((id,i) => {
        const source = id.split('.')[0];
        if (i < s.ones*people || source !== 'O' && !s.rods.includes(source)) return;
        const waiting = source === 'O' && !s.onesIn;
        tile(art,id,232+i%6*13,bankY+(waiting ? 143 : 32+Math.floor(i/6)*17),'bank-ones',waiting);
      });
      if (!s.onesIn) label(art,270,bankY+168,'6 waiting',12);

      const rows = seq(people).map(i => {
        const y = 392+i*29;
        const row = svg(art,'g',{'data-share':i+1});
        rect(row,area(12,y,296,26),{rx:4,stroke:'var(--boundary)',fill:'none'});
        label(row,35,y+18,i+1,14);
        rect(row,area(152,y+4,22,18),{rx:3,stroke:s.zero ? action : 'var(--boundary)',fill:'none'});
        if (s.zero) label(row,163,y+18,'0',14);
        return {row, y};
      });
      rows.forEach(({row,y},i) => {
        for (const round of seq(s.hundreds)) tile(row,hIds[round*people+i],66+round*19,y+7,`share-${i+1}`);
        for (const round of seq(s.ones)) tile(row,oIds[round*people+i],194+round*18,y+7,`share-${i+1}`);
      });
    }

    const native = button(actions, 'share-step', '');
    const undo = button(actions, 'undo', 'Previous step');
    const motions = new Set();
    const syncReset = () => setResetAvailable?.(state !== original || motions.size > 0);
    function render(prefix = '', motion = false) {
      const animate = motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const before = figures;
      // Sample CSS transforms before canceling; the previous committed slot may not yet be visible.
      if (animate) for (const pose of before.values()) {
        if (!pose.g.getAnimations().length) continue;
        const matrix = new DOMMatrixReadOnly(getComputedStyle(pose.g).transform);
        pose.x = matrix.e;
        pose.y = matrix.f;
      }
      const rounds = state.hundreds > shown?.hundreds ? hIds : state.ones > shown?.ones ? oIds : [];
      shown = state;
      const focused = document.activeElement;
      art.getAnimations({subtree:true}).forEach(animation => animation.cancel());
      motions.clear();
      draw(state);
      drawRecord(state);
      const move = nextMove(state);
      native.textContent = move?.name ?? 'All shares complete';
      native.disabled = !move;
      undo.disabled = history.length === 0;
      if (focused === native && native.disabled) undo.focus({preventScroll:true});
      if (focused === undo && undo.disabled) native.focus({preventScroll:true});
      if (animate) {
        const translate = ({x,y}) => `translate(${x}px,${y}px)`;
        for (const [id,to] of figures) {
          const from = before.get(id);
          if (from && (from.x !== to.x || from.y !== to.y)) {
            const round = Math.floor(rounds.indexOf(id) / people);
            const pending = to.g.animate([{transform:translate(from)},{transform:translate(to)}],{
              duration:410, delay:75*Math.max(0,round), fill:'backwards', easing:'ease-in-out',
            });
            motions.add(pending);
            pending.onfinish = () => { motions.delete(pending); syncReset(); };
          }
        }
      }
      syncReset();
      const s = state, {k,h,t,o} = bankCounts(s);
      boardText.textContent = `Bank: ${k} thousands, ${h + (s.hundredsIn ? 0 : 4)} hundreds, ${t} tens and ${o + (s.onesIn ? 0 : 6)} ones. `
        + `Each of the six shares holds ${s.hundreds} hundreds, 0 tens and ${s.ones} ones.`;
      const share = 100*s.hundreds+s.ones;
      const bank = k*1000+h*100+t*10+o+(s.hundredsIn ? 0 : 400)+(s.onesIn ? 0 : 6);
      if (k === 2) current.textContent = 'The bank holds 2 thousands, with 4 hundreds, 3 tens and 6 ones waiting. Two thousands are not enough to give one to each of six shares.';
      else if (!s.hundredsIn) current.textContent = `${k ? 'One thousand' : 'Both thousands'} opened into ${h} hundreds. The 4 original hundreds are still waiting.`;
      else if (h) current.textContent = 'Twenty traded hundreds and four original hundreds make 24 hundreds to share.';
      else if (!s.tensIn) current.textContent = 'Each share gets 4 hundreds. Subtract 24 hundreds: zero hundreds are left.';
      else if (!s.zero) current.textContent = 'The line 03 shows zero hundreds left and 3 tens brought down. Three tens cannot give one whole ten to each of six shares.';
      else if (!s.rods.length) current.textContent = 'The 0 above the 3 means zero tens per share. Subtract 0 tens below: all 3 rods stay in the bank.';
      else if (!s.onesIn) current.textContent = `The opened ${s.rods.length === 1 ? 'rod makes' : 'rods make'} ${o} loose ones. ${t ? `${t} ${t === 1 ? 'rod stays' : 'rods stay'} closed.` : 'The 6 original ones are still waiting.'}`;
      else if (o) current.textContent = 'Thirty traded ones and six original ones make 36 ones to share.';
      else current.textContent = '406 R0. Each share has 4 hundreds, 0 tens and 6 ones: five from rods and one original. Subtract all 36 ones: none are left.';
      equation.textContent = `6 × ${share} + ${integer(bank)} = 2,436${move ? '' : '; 0 ≤ 0 < 6'}`;
      if (prefix) status.textContent = `${prefix} ${current.textContent} ${equation.textContent}.`;
    }
    native.addEventListener('click', () => {
      const move = nextMove(state);
      if (!move) return;
      history.push(state);
      state = move.next;
      render(`${move.name}.`,true);
    });
    undo.addEventListener('click', () => {
      if (!history.length) return;
      state = history.pop();
      render('Undid the last step.',true);
    });
    render();
    return () => {
      history.length = 0;
      state = original;
      render('Reset.');
    };
  }

  function seatThreshold({scene, current, equation, actions, status, setResetAvailable}) {
    const {art} = diagram(scene, 'division-seats', 261);
    const relocate = movement(art, '[data-rider]', 'rider', setResetAvailable);
    const initial = {riding: true, order: 302};
    let state = initial;
    const perVehicle = 4, subtotal = 1200;
    const options = [300, 301, 302];
    const cars = [area(8, 62, 144, 93), area(168, 62, 144, 93)];
    const overflow = area(8, 164, 144, 92), canceled = area(168, 164, 144, 92);
    const proposed = element(scene, 'div', 'representation-actions');
    proposed.setAttribute('role', 'group');
    proposed.setAttribute('aria-label', 'Proposed vehicle order');
    scene.prepend(proposed);
    const choices = options.map(n => button(proposed, 'order', `Order ${n} vehicles`));
    const toggle = button(actions, 'rider', 'Cancel the last rider');
    const writeRows = table(scene, 'Seats by proposed order', ['Order', 'Seats', 'Short', 'Free']);
    const headcount = s => subtotal + perVehicle + Number(s.riding);
    function result(s, n) {
      const seats = n * perVehicle, need = headcount(s) - seats;
      return {seats, short: Math.max(0, need), free: Math.max(0, -need)};
    }
    function draw(s) {
      art.replaceChildren();
      const people = [];
      rect(art, area(8, 8, 304, 45), {rx: 5, fill: soft});
      label(art, 160, 27, 'First 300 vehicles: full');
      label(art, 160, 45, '1,200 riders seated', 14);
      cars.forEach((car, i) => {
        const n = 301 + i;
        const ordered = s.order >= n;
        const vehicle = svg(art, 'g', {'data-vehicle': n, 'data-ordered': String(ordered)});
        rect(vehicle, car, {rx: 5, 'stroke-dasharray': ordered ? 'none' : '4 3'});
        label(vehicle, car.x + 72, 82, `Vehicle ${n}`, 15);
        if (!ordered) label(vehicle, car.x + 72, 144, 'Not ordered', 13);
        for (const j of seq(perVehicle)) {
          const x = car.x + 17 + (i ? 0 : 28) + (j % 2) * 25;
          const y = 92 + Math.floor(j / 2) * 22;
          rect(vehicle, area(x, y, 18, 18), {rx: 4, 'data-seat': j + 1, 'stroke-dasharray': ordered ? 'none' : '2 2'});
          if (ordered && (!i || j === 0 && s.riding)) {
            people.push([x + 9, y + 9, i ? 1205 : 1201 + j, `vehicle-${n}`]);
          }
        }
      });
      rect(art, overflow, {rx: 5, 'stroke-dasharray': '4 3'});
      label(art, 80, 184, 'Unseated riders', 14);
      rect(art, canceled, {rx: 5, 'stroke-dasharray': '4 3'});
      label(art, 240, 184, 'Canceled-rider slot', 14);
      if (s.order === 300) for (const i of seq(perVehicle)) {
        people.push([22 + i * 16, 204, 1201 + i, 'overflow']);
      }
      if (!s.riding || s.order < 302) {
        people.push([s.riding ? 30 : 192, 228, 1205, s.riding ? 'overflow' : 'canceled']);
      }
      for (const [x, y, id, lane] of people) {
        const person = svg(art, 'g', {'data-rider': id, 'data-lane': lane});
        dot(person, x, y, 5.5);
        if (id === 1205) svg(person, 'circle', {cx: x, cy: y, r: 8, fill: 'none', stroke: action, 'stroke-width': 1.5});
      }
    }
    function render(prefix = '', animate = false) {
      relocate(() => draw(state), animate, state.riding !== initial.riding || state.order !== initial.order);
      toggle.textContent = state.riding ? 'Cancel the last rider' : 'Bring back the last rider';
      choices.forEach((control, i) => control.setAttribute('aria-pressed', String(state.order === options[i])));
      const n = headcount(state), q = Math.floor(n / perVehicle), r = n % perVehicle;
      const least = q + Number(r > 0), {seats, short, free} = result(state, state.order);
      writeRows(options.map(order => {
        const row = result(state, order);
        return [order, integer(row.seats), row.short, row.free];
      }));
      current.textContent = `${integer(n)} riders; ${q} full vehicles and ${r} left over if filled in order. At least ${least} vehicles are needed. Order ${state.order}: ${integer(seats)} seats, ${short} ${short === 1 ? 'rider' : 'riders'} unseated, ${free} seats free.${!state.riding ? ' The last rider is in the canceled slot.' : ''}`;
      equation.textContent = `${integer(n)} = 4 × ${q} + ${r}`;
      if (prefix) status.textContent = `${prefix} ${current.textContent}`;
    }
    function commit(next, text) {
      state = next;
      render(text, true);
    }
    const riderResult = s => s.riding ? 'The last rider is back.' : 'The last rider canceled.';
    toggle.addEventListener('click', () => {
      const next = {...state, riding: !state.riding};
      commit(next, riderResult(next));
    });
    choices.forEach((control, i) => control.addEventListener('click', () => {
      if (state.order !== options[i]) commit({...state, order: options[i]}, `Selected ${options[i]} vehicles.`);
    }));
    render();
    return () => { state = initial; render('Reset.'); };
  }

  return {
    'partial-quotient-group-ledger': {
      title: 'Credit complete groups',
      instruction: 'How many groups of four are in 84 items? Credit complete groups and watch the numbered boxes move. Compare 10 + 10 + 1 groups with 20 + 1. When does a correct check still leave a group to make?',
      setup: groupLedger,
    },
    'place-quotient-share-and-trade': {
      title: 'Share 2,436 among six',
      instruction: 'What goes in the tens place? Open packs and share one step at a time. A dot marks an original hundred or one. Numbers and letters trace traded units to their packs or rods. Dashed edges mean the units are waiting.',
      setup: placeShares,
    },
    'seat-capacity-threshold': {
      title: 'Test the last seat',
      instruction: 'How many vehicles will seat everyone, four riders per vehicle? Try different orders. Then cancel or bring back the ringed rider. Does one rider change the least number of vehicles you need?',
      setup: seatThreshold,
    },
  };
}
