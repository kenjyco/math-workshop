const SVG_NS = "http://www.w3.org/2000/svg";
const WIDTH = 400;
const LEFT = 34;
const SPAN = 332;
const INK = "#19354a";
const TRACK = "#aabac7";
const BLUE = "#a8d7f2";
const GOLD = "#ffdb8e";

function svgNode(parent, name, attributes = {}, text) {
  const node = parent.ownerDocument.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) {
    node.setAttribute(key, value);
  }
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function label(parent, x, y, text, attributes = {}) {
  return svgNode(parent, "text", { x, y, ...attributes }, text);
}

function line(parent, x1, y1, x2, y2, stroke = INK, attributes = {}) {
  return svgNode(parent, "line", { x1, y1, x2, y2, stroke, ...attributes });
}

function box(parent, x, y, width, height, fill, attributes = {}) {
  return svgNode(parent, "rect", { x, y, width, height, fill, ...attributes });
}

function setup(svg, height, description) {
  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${WIDTH} ${height}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", description);
  svg.setAttribute("font-family", "system-ui, sans-serif");
  svg.setAttribute("font-size", "15");
  svg.setAttribute("fill", INK);
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.height = "auto";
}

function button(parent, text, activate) {
  const node = parent.ownerDocument.createElement("button");
  node.type = "button";
  node.textContent = text;
  node.addEventListener("click", activate);
  parent.append(node);
  return node;
}

// A new command starts at the geometry currently on screen, not at the
// previous command's destination. Reset can stop and snap synchronously.
function motion(svg, initial, draw) {
  const win = svg.ownerDocument.defaultView;
  const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
  let values = initial.slice();
  let frame = null;
  draw(values);

  function stop() {
    if (frame !== null) win.cancelAnimationFrame(frame);
    frame = null;
  }

  function go(target, instant = false) {
    stop();
    if (instant || reduced.matches || target.every((v, i) => v === values[i])) {
      values = target.slice();
      draw(values);
      return;
    }
    const from = values.slice();
    const start = win.performance.now();
    function tick(now) {
      const t = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 450));
      const eased = t * t * (3 - 2 * t);
      values = t === 1 ? target.slice() : target.map((v, i) => from[i] + (v - from[i]) * eased);
      draw(values);
      frame = t < 1 ? win.requestAnimationFrame(tick) : null;
    }
    frame = win.requestAnimationFrame(tick);
  }

  return { go, stop };
}

const colors = ['#bddcd6', '#f4d7ac', '#c8d8ee', '#e6cbdc', '#dcd8b8', '#bebfdc', '#c2d7b9'];
const fractionName = (n, d) => {
  let a = n, b = d;
  while (b) [a, b] = [b, a % b];
  return d / a === 1 ? String(n / a) : `${n / a}/${d / a}`;
};

function scale(svg, end, unit, span = SPAN) {
  const step = span / end;
  line(svg, LEFT, 37, LEFT + span, 37);
  for (let k = 0; k <= end; k++) {
    line(svg, LEFT + k * step, 31, LEFT + k * step, 41);
    const unitLabel = unit === 'cups' && k === 1 ? 'cup' : unit;
    label(svg, LEFT + k * step, 23, `${k} ${unitLabel}`, {'text-anchor': 'middle'});
  }
  return step;
}

function picked(buttons, selected) {
  buttons.forEach((node, i) => {
    node.setAttribute('aria-pressed', String(i === selected));
  });
}

// Each record has a physical source address and a destination in its person's lane.
// Reversing a round moves the very same SVG group back to that address.
function mountDeal({svg, actions, report}, juice, initial) {
  const cases = juice ? [[1, 2], [1, 4], [1, 1]] : [[3, 4], [7, 3]];
  let choice = initial;
  let stage = 0;
  let transitions, objects, cuts, animation;
  const names = cases.map(([stock, n], i) => button(actions,
    juice ? `${n} ${n === 1 ? 'person' : 'people'}` : `${stock} meters, ${n} people`, () => {
      if (choice !== i) { choice = i; rebuild(); }
    }));
  const advance = button(actions, '', () => { stage++; update(); });
  const back = button(actions, '', () => { stage--; update(); });

  function rebuild() {
    animation?.stop();
    stage = 0;
    objects = [];
    cuts = [];
    const [stock, n] = cases[choice];
    const seven = !juice && stock === 7;
    const sourceRows = juice ? 1 : stock;
    const shareY = 61 + sourceRows * 30 + 41;
    // Use the tallest case so changing the number of recipients keeps
    // the scale, the source and the deal buttons in their places.
    const height = Math.max(...cases.map(([meters, people]) => 61 + meters * 30 + 41 + people * 32 + 28));
    setup(svg, height, juice ? 'The available third of a liter and its equal shares' : 'Individual meter ribbons and the people receiving their pieces');
    const px = scale(svg, juice ? 1 : 3, juice ? 'L' : 'm', 300);
    const x0 = LEFT;
    const row = i => 61 + 30 * i;
    const receiver = j => shareY + 32 * j;
    const barH = 20;
    for (let j = 0; j < n; j++) {
      box(svg, x0, receiver(j), px * (juice ? 1/3 : 7/3), barH, 'none',
        {stroke: TRACK, 'stroke-dasharray': '4 3'});
      label(svg, x0 - 4, receiver(j) + 15, 'P' + (j+1), {'text-anchor':'end', 'font-size':13});
    }
    if (juice) {
      box(svg, x0, row(0), px, barH, 'white', {stroke: INK});
      for (let k = 1; k < 3*n; k++) {
        const tick = line(svg, x0+k*px/(3*n), row(0), x0+k*px/(3*n), row(0)+barH,
          k % n === 0 ? INK : TRACK);
        if (k % n) cuts.push({tick, from:0, y:row(0)});
      }
    }
    label(svg, x0, shareY - 10, 'Shares · each lane begins at zero');
    const splitStage = seven ? 2 : 0;
    for (let i = 0; i < stock; i++) {
      const letter = String.fromCharCode(65 + i);
      const whole = seven && i < 6;
      const denom = whole ? 1 : n;
      const length = juice ? 1/3 : 1;
      box(svg, x0, row(i), px*length, barH, 'none', {stroke: INK, 'stroke-dasharray':'4 2'});
      if (!juice) label(svg, x0-5, row(i)+15, letter, {'text-anchor':'end'});
      for (let j = 0; j < denom; j++) {
        const who = whole ? i%3 : j;
        const at = whole ? Math.floor(i/3) : seven ? 2 : juice ? 0 : i/4;
        const w = px*length/denom;
        const startX = x0 + w*j;
        const endX = x0 + px*at;
        const group = svgNode(svg, 'g');
        const id = juice ? String(j+1) : letter+(whole ? '' : String(j+1));
        const caption = juice ? 'Piece '+id : 'Ribbon '+id;
        const round = juice ? 2 : whole ? Math.floor(i/3)+1 : seven ? 4 : i+2;
        svgNode(group, 'title', {}, caption+' to person '+(who+1));
        const fill = box(group, 0, 0, w, barH, colors[juice ? j : i]);
        const details = svgNode(group, 'g');
        box(details, 0, 0, w, barH, 'none',{stroke: INK});
        if (w >= 19) label(details,w/2,15,id,{'text-anchor':'middle','font-size':12});
        objects.push({group, details, fill, startX, endX, startY:row(i), endY:receiver(who),
          round, split:whole ? -1 : splitStage, id, who});
      }
    }
    transitions = juice
      ? ['Split the available third', 'Show equal shares', 'Put shares back']
      : seven ? ['Deal ribbons A to C', 'Deal ribbons D to F', 'Cut G into thirds', 'Deal the three pieces of G', 'Put shares back']
              : ['Cut each meter into fourths', 'Deal ribbon A', 'Deal ribbon B', 'Deal ribbon C', 'Put shares back'];
    animation = motion(svg, [0,...objects.map(()=>0)], ([split,...positions]) => {
      for (const {tick, y} of cuts) tick.setAttribute('y2', y+barH*split);
      objects.forEach((p,i) => {
        const t=positions[i];
        p.group.setAttribute('transform',`translate(${p.startX+(p.endX-p.startX)*t} ${p.startY+(p.endY-p.startY)*t})`);
        p.details.setAttribute('opacity',p.split<0 ? 1 : split);
        if (juice) p.fill.setAttribute('fill',split>0 ? colors[p.who] : colors[0]);
      });
    });
    update(true);
  }
  function update(instant=false) {
    const [stock,n]=cases[choice];
    const seven = !juice && stock===7;
    picked(names,choice);
    const last=stage===transitions.length;
    const beforeReturn=stage===transitions.length-1;
    advance.disabled=last;
    advance.textContent=transitions[stage] || 'Shares returned';
    back.disabled=stage===0;
    back.textContent=stage ? 'Undo · '+transitions[stage-1] : 'Undo deal';
    const cut=stage >= (seven ? 3 : 1);
    animation.go([Number(cut),...objects.map(p=>Number(!last && p.round<=stage))],instant);
    const unit=juice ? 'L' : 'm';
    const total=juice ? '1/3' : String(stock);
    const share=juice ? fractionName(1,3*n) : fractionName(stock,n);
    let description=juice ? 'Only the first third of the liter contains juice.' : seven
      ? 'Each ribbon measures one meter. Where will the seventh meter go after everyone has two meters?'
      : 'Each ribbon measures one meter. How can each person receive one fourth of every ribbon?';
    let equation=`${total} ${unit} ÷ ${n} = ? ${unit} per person`;
    if (last || beforeReturn) {
      description=last ? 'All identified pieces fit their original outlines again.' : `Every person has ${share} ${unit}. Follow the source labels into each lane.`;
      equation=last ? `${n} × ${share} ${unit} = ${total} ${unit}` : `${total} ${unit} ÷ ${n} = ${share} ${unit} per person`;
    } else if (stage) {
      const moved=objects.filter(p=>p.round===stage);
      description=moved.length ? moved.map(p=>p.id+' → P'+(p.who+1)).join(', ')+'. Each piece retains its length.' :
        juice ? `The whole liter would contain ${3*n} equal pieces. Only the first ${n} contain juice.` :
        seven ? 'Ribbon G is cut into three equal pieces. The other six meters are already shared.' : 'Each source meter now has four equal pieces. Each piece number names its recipient.';
      if (moved.length) equation=seven ? `${stage} m per person so far` : `${stage-1}/4 m per person so far`;
    }
    report(description,equation,stage>0);
  }
  rebuild();
  return () => { stage=0; update(true); };
}

function mountPortions({svg, actions, report}) {
  const cases=[[2,3],[2,4],[0,3]];
  let selected=0, count=0, animation;
  const sizes=cases.map(([total,d],i)=>button(actions,`${total} cups · 1/${d} cup per scoop`,()=>{
    if (selected === i) return;
    selected=i; count=0; rebuild();
  }));
  const add=button(actions,'Count one serving',()=>{count++; update();});
  const remove=button(actions,'Uncount one serving',()=>{count--; update();});
  function rebuild(){
    animation?.stop();
    const [total,d]=cases[selected];
    setup(svg,200,'Count whole scoop intervals inside the available oats');
    const px=scale(svg,2,'cups');
    label(svg,LEFT,75,`Stock · ${total} cups available`);
    box(svg,LEFT,84,2*px,26,'none',{stroke:TRACK,'stroke-dasharray':'4 3'});
    if (total) box(svg,LEFT,84,total*px,26,'#edf2f6',{stroke:INK});
    const fill=box(svg,LEFT,84,0,26,BLUE);
    const tags=[];
    for (let i=0;i<total*d;i++) {
      line(svg,LEFT+i*px/d,84,LEFT+i*px/d,110);
      tags.push(label(svg,LEFT+(i+.5)*px/d,102,String(i+1),{'text-anchor':'middle'}));
    }
    label(svg,LEFT,150,`One serving · 1/${d} cup`);
    box(svg,LEFT,160,px/d,21,GOLD,{stroke:INK});
    animation=motion(svg,[0],([value])=>{
      fill.setAttribute('width',value*px/d);
      tags.forEach((tag,i)=>tag.setAttribute('opacity',Math.max(0,Math.min(1,value-i))));
    });
    update(true);
  }
  function update(instant=false){
    const [total,d]=cases[selected];
    picked(sizes,selected);
    add.disabled=count>=total*d;remove.disabled=count===0;
    animation.go([count],instant);
    const counted=fractionName(count,d);
    const countedUnit = count > 0 && count <= d ? 'cup' : 'cups';
    const description=`${count} ${count===1?'serving':'servings'} counted, covering ${counted} ${countedUnit}.`+
      (total===0?' The jar is empty.':count===total*d?' The last serving reaches the far end.':' Each numbered interval is one serving.');
    const equation=count===total*d ? `${total} ÷ (1/${d}) = ${count} servings. ${count} × 1/${d} cup = ${total} cups.` :
      `${count} × 1/${d} cup = ${counted} ${countedUnit} counted.`;
    report(description,equation,count>0||selected!==0);
  }
  rebuild();
  return ()=>{selected=0;count=0;rebuild();};
}

export function specifications(ui) {
  return {
    'deal-ribbons': {
      title: 'Follow the pieces into equal shares',
      instruction: 'How much ribbon reaches each person? Follow the ribbon letters and piece numbers.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountDeal({svg, actions, report}, false, 0);
      },
    },
    'deal-seven': {
      title: 'Share whole ribbons and pieces',
      instruction: 'Which ribbons need to be cut so that each person receives the same length?',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountDeal({svg, actions, report}, false, 1);
      },
    },
    'share-a-third': {
      title: 'Share the available juice',
      instruction: 'Which third contains juice? Choose how many people will share it, then follow their pieces.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountDeal({svg, actions, report}, true, 0);
      },
    },
    'count-scoops': {
      title: 'Count the servings that fit',
      instruction: 'How does a smaller scoop change the number of servings? Compare both scoops and an empty jar.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountPortions({svg, actions, report});
      },
    }
  };
}
