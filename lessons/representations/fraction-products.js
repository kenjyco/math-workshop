const NS = "http://www.w3.org/2000/svg";
const W = 400;
const LEFT = 29;
const RIGHT = 373;
const INK = "#202d3d";
const GUIDE = "#65758a";
const BLUE = "#dbeafe";
const PURPLE = "#693ca1";
const GROUP = "#ddcdf7";
const GREEN = "#19704d";
const EXTRA = "#bce8d0";
const ROSE = "#9d3853";
const OMITTED = "#fae1e8";

function picture(svg, height, label, width = W) {
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  svg.style.width = "100%";
  svg.style.height = "auto";
  svg.style.display = "block";

  function add(tag, attributes, content) {
    const node = svg.ownerDocument.createElementNS(NS, tag);
    for (const [key, v] of Object.entries(attributes)) node.setAttribute(key, v);
    if (content !== undefined) node.textContent = content;
    svg.append(node);
  }

  return {
    clear: () => svg.replaceChildren(),
    text(x, y, content, options = {}) {
      const {color = INK, size = 16, anchor = "start", bold = false} = options;
      add("text", {
        x, y, fill: color, "font-size": size, "text-anchor": anchor,
        "font-family": "system-ui, sans-serif", "font-weight": bold ? 650 : 400
      }, content);
    },
    line(x1, y1, x2, y2, color = INK, width = 1, dash) {
      const attrs = {x1, y1, x2, y2, stroke: color, "stroke-width": width};
      if (dash) attrs["stroke-dasharray"] = dash;
      add("line", attrs);
    },
    rect(x, y, width, height, fill, stroke = "none", dash) {
      if (width <= 0 || height <= 0) return;
      const attrs = {x, y, width, height, fill, stroke};
      if (dash) attrs["stroke-dasharray"] = dash;
      add("rect", attrs);
    }
  };
}

function ruler(pic, end, y, unit) {
  const x = n => LEFT + n / end * (RIGHT - LEFT);
  pic.line(LEFT, y, RIGHT, y, GUIDE);
  const marks = end <= 8 ? Array.from({length: end + 1}, (_, i) => i) : [0, end];
  for (const n of marks) {
    pic.line(x(n), y - 4, x(n), y + 4, GUIDE);
    pic.text(x(n), y + 19, String(n), {size: 14, anchor: "middle"});
  }
  pic.text(LEFT, y + 39, `Measure in ${unit}`, {size: 14});
}

function button(actions, label, onClick) {
  const node = actions.ownerDocument.createElement("button");
  node.type = "button";
  node.textContent = label;
  node.style.minHeight = "44px";
  node.style.margin = "2px 4px 2px 0";
  node.addEventListener("click", onClick);
  actions.append(node);
  return node;
}

function pressed(node, on) {
  node.setAttribute("aria-pressed", String(on));
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = n => Math.max(0, Math.min(1, n));

function motion(svg, draw) {
  const win = svg.ownerDocument.defaultView;
  const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = null;
  let current;

  function stop() {
    if (frame !== null) win.cancelAnimationFrame(frame);
    frame = null;
  }

  function paint(values) {
    current = values;
    draw(...values);
  }

  return {
    jump(values) {
      stop();
      paint(values);
    },
    move(target) {
      stop();
      if (reduced.matches || current.every((n, i) => n === target[i])) {
        paint(target);
        return;
      }
      const start = current;
      const time = win.performance.now();
      function tick(now) {
        frame = null;
        const t = reduced.matches ? 1 : clamp((now - time) / 440);
        const eased = t * t * (3 - 2 * t);
        paint(t === 1 ? target : start.map((n, i) => lerp(n, target[i], eased)));
        if (t < 1) frame = win.requestAnimationFrame(tick);
      }
      frame = win.requestAnimationFrame(tick);
    }
  };
}

function mountFractionOf({svg,actions,report},initial) {
  let choice=initial;
  let stage=0;
  const pic=picture(svg,350,'Partition the starting quantity into four equal groups');
  svg.style.maxWidth='540px';
  const span=RIGHT-LEFT;
  function draw(cut, dock, take, compare) {
    pic.clear();
    const q=choice ? 2/3 : 6;
    const part=q/4;
    const top=113, grouped=170;
    // Both quantities use the same six-liter ruler. Enlarge just the
    // first liter below when the learner needs to follow individual twelfths.
    const px=span/(choice ? 1 : 6);
    const x=n=>LEFT+n*px;
    const atLiter=n=>LEFT+n*span/6;
    pic.text(LEFT,19,'Liters',{bold:true});
    pic.rect(LEFT,29,q*span/6,12,BLUE,INK);
    pic.line(LEFT,44,RIGHT,44);
    for(let i=0;i<=6;i++){
      pic.line(atLiter(i),41,atLiter(i),50);
      pic.text(atLiter(i),65,String(i),{size:14,anchor:'middle'});
    }
    if(choice){
      // The two ends of the 0–1 interval lead to the expanded 1 L frame.
      pic.line(LEFT,69,LEFT,81,GUIDE,1,'3 3');
      pic.line(atLiter(1),69,RIGHT,81,GUIDE,1,'3 3');
      pic.line(LEFT,81,RIGHT,81,GUIDE,1);
    }
    pic.text(LEFT,96,choice?'Detail of 1 L · color shows the two thirds':'6 L · split into four equal groups',{size:16,bold:true});
    pic.rect(x(0),top,span,24,'white',GUIDE);
    pic.rect(x(0),top,q*px,24,BLUE,INK);
    if(choice) {
      pic.rect(x(1/3),top,px/3,24,'#f2d4a4',INK);
      for(let i=1;i<12;i++)pic.line(x(i/12),top,x(i/12),top+24*cut,GUIDE,1);
      pic.text(x(1/24),top+17,'A',{size:14,anchor:'middle',bold:true});
      pic.text(x(3/8),top+17,'B',{size:14,anchor:'middle',bold:true});
    } else {
      for(let i=1;i<4;i++)pic.line(x(i*part),top,x(i*part),top+24*cut,PURPLE,2);
    }
    pic.text(LEFT,161,choice?'One A piece and one B piece per pair':'Equal amounts, each measured from the marks',{size:14});
    if(dock>0) {
      for(let s=0;s<(choice?2:1);s++) {
        for(let j=0;j<4;j++) {
          const begin=choice ? (s*4+j)/12 : j*part;
          const dest=choice ? (2*j+s)/12 : begin;
          const w=px*(choice ? 1/12 : part);
          pic.rect(x(lerp(begin,dest,dock)),lerp(top,grouped,dock),w,24,
            s ? '#f2d4a4' : BLUE, INK);
        }
      }
      for(let j=0;j<4;j++) {
        pic.line(x(j*part),grouped+26,x(j*part),grouped+31,PURPLE,1.5);
        pic.line(x(j*part),grouped+31,x((j+1)*part),grouped+31,PURPLE,1.5);
        pic.line(x((j+1)*part),grouped+26,x((j+1)*part),grouped+31,PURPLE,1.5);
        pic.text(x((j+.5)*part),grouped+47,String(j+1),{size:14,anchor:'middle'});
      }
    }
    if(take>0) {
      const end=x(3*part*take);
      pic.line(LEFT,grouped+56,end,grouped+56,PURPLE,4);
      pic.line(LEFT,grouped+50,LEFT,grouped+59,PURPLE,2);
      pic.line(end,grouped+50,end,grouped+59,PURPLE,2);
    }
    if(compare>0) {
      pic.text(LEFT,258,'One fourth from each of three copies',{size:15});
      for(let r=0;r<3;r++) {
        const y=269+r*19;
        pic.rect(x(0),y,q*px,14,'none',GUIDE);
        pic.rect(x(0),y,part*px*compare,14,GROUP,PURPLE);
        for(let j=1;j<4;j++)pic.line(x(j*part),y,x(j*part),y+14,GUIDE);
      }
    }
  }
  const animation=motion(svg,draw);
  const cases=['Start with 6 L','Start with 2/3 L'].map((name,i)=>button(actions,name,()=>{
    if (choice === i) return;
    choice=i;stage=0;update(true);
  }));
  const next=button(actions,'',()=>{stage++;update();});
  const back=button(actions,'',()=>{stage--;update();});
  function update(jump=false) {
    const labels=['Split into four equal amounts','Dock the four groups','Take three amounts','Compare three copies'];
    const q=choice?'2/3':'6', share=choice?'1/6':'1 1/2', result=choice?'1/2':'4 1/2';
    cases.forEach((b,i)=>pressed(b,i===choice));
    next.disabled=stage===4; back.disabled=stage===0;
    next.textContent=labels[stage]||'Both products checked';back.textContent=stage ? 'Undo · '+labels[stage-1] : 'Undo';
    const values=[1,2,3,4].map(i=>Number(stage>=i));
    if(jump)animation.jump(values);else animation.move(values);
    const descriptions=[
      'Start with '+q+' L. Choose the amount before splitting it.',
      choice?'A and B are thirds of a liter. Each has four twelfths.':'Each of the four groups spans 1 1/2 L.',
      choice?'Each numbered group contains one A twelfth and one B twelfth. Four pairs account for all 2/3 L.':'The four groups are equal. Each still spans the same volume.',
      'The bracket covers the first three groups. The fourth group stays in view.',
      'Read down the first column. Taking one fourth from three copies matches three groups from one copy.'
    ];
    const equations=[`3/4 of ${q} L`,choice?'2 × 4 twelfths = 8/12 L':'6 L ÷ 4 = 1 1/2 L',`Each group: ${q} L ÷ 4 = ${share} L`,
      `3 × ${share} L = ${result} L`,`(3 × ${q} L) ÷ 4 = ${result} L`];
    report(descriptions[stage],equations[stage],stage!==0||choice!==initial);
  }
  update(true);return ()=>{choice=initial;stage=0;update(true);};
}

function mountScale({svg,actions,report},rename) {
  const pic=picture(svg,210,rename?'Subdivide each quarter without moving the endpoint':'Compare a scaled strip with one full copy');
  const px=(RIGHT-LEFT)/2, reference=3/4;
  const x=n=>LEFT+n*px;
  let factor=-1, prediction=null, split=false;
  const factors=[2/3,1,5/3,2],names=['2/3','3/3','5/3','2'];
  const lengths=['shorter','same length','longer'];
  function draw(end,reveal,subdivision) {
    pic.clear();
    pic.text(LEFT,23,'Reference · 3/4 m',{bold:true});
    pic.rect(LEFT,32,px*(rename?1:reference),23,'none',INK);
    pic.rect(LEFT,32,px*reference,23,BLUE,INK);
    for(let i=1;i<=(rename?4:3);i++)pic.line(x(i/4),32,x(i/4),55,INK);
    if(rename) {
      for(let i=1;i<12;i++)if(i%3)pic.line(x(i/12),32,x(i/12),32+subdivision*23,GREEN,1.4);
      pic.text(LEFT,93,split?'Each quarter has three twelfths.':'Trace the end before adding new marks.',{size:15});
    } else {
      pic.text(LEFT,91,reveal === 1 ? 'Scaled strip · each part is 1/4 m' : 'Scaled strip',{size:15});
      if(reveal>0) {
        if(end<reference)pic.rect(x(end),98,(reference-end)*px,23,'none',ROSE,'4 3');
        pic.rect(LEFT,98,Math.min(end,reference)*px,23,GROUP,PURPLE);
        if(end>reference)pic.rect(x(reference),98,(end-reference)*px,23,EXTRA,GREEN);
        for(let i=1;i<end*4;i++)pic.line(x(i/4),98,x(i/4),121,INK,.8);
      }
      // Trace the same endpoint on both strips, leaving room for the label.
      pic.line(x(reference),30,x(reference),74,GUIDE,1,'4 3');
      pic.line(x(reference),95,x(reference),131,GUIDE,1,'4 3');
    }
    ruler(pic,2,155,'meters');
  }
  const animation=motion(svg,draw);
  let factorButtons=[],predictions=[],hide,renameButton;
  if(rename) {
    renameButton=button(actions,'',()=>{split=!split;update();});
  } else {
    // Keep multiplier choices above the drawing, clear of the changing feedback.
    const multipliers=svg.ownerDocument.createElement('div');
    multipliers.className='representation-actions';
    multipliers.setAttribute('role','group');
    multipliers.setAttribute('aria-label','Choose a multiplier');
    svg.before(multipliers);
    factorButtons=['Take 2 of 3 parts','Take 3 of 3 parts','Take 5 of 3 parts','Use two copies'].map((name,i)=>button(multipliers,name,()=>{
      if (factor === i) return;
      factor=i;prediction=null;update(true);
    }));
    // Reserve space for the selected checkmark so the rows never reflow on a tap.
    factorButtons.forEach(b=>{
      b.style.flex='1 1 9.75em';
      b.style.paddingInline='.5em';
    });
    predictions=lengths.map((name,i)=>button(actions,'Predict '+name,event=>{
      if (factor<0 || prediction!==null || event.detail>1) return;
      prediction=i;
      update();
    }));
    hide=button(actions,'Hide the comparison',()=>{
      prediction=null;
      update(true);
    });
  }
  function update(jump=false) {
    const shown=prediction!==null;
    const target=[shown?reference*factors[factor]:0,Number(shown),Number(split)];
    // Cancel any moving strip and clear it before enabling a fresh prediction.
    if(jump)animation.jump(target);else animation.move(target);
    let desc,eq,feedback;
    if(rename) {
      renameButton.textContent=split?'Bundle the twelfths into quarters':'Split each quarter of the meter into three';
      desc=split?'Nine twelfths reach the same endpoint as three quarters.':'Find the fixed endpoint of the shaded strip.';
      eq=split?'3/4 m × 3/3 = 9/12 m':'3/4 m';
    } else {
      factorButtons.forEach((b,i)=>pressed(b,i===factor));
      predictions.forEach(b=>{b.disabled=factor<0||shown;});
      hide.disabled=!shown;
      desc=factor<0?'Choose a multiplier above the strip.':'Choose a prediction to reveal the scaled strip.';
      eq=factor<0?'Reference = 3/4 m':names[factor]+' × 3/4 m';
      if(shown) {
        const actual=Math.sign(factors[factor]-1)+1;
        const verdict=prediction===actual?'Correct!':'Incorrect.';
        feedback=verdict+' You predicted '+['a shorter strip','the same length','a longer strip'][prediction]+'.';
        desc=[
          'The strip is shorter because you used only two of the three equal parts.',
          'The strip is the same length because three thirds make one whole copy.',
          'The strip is longer because five thirds make one copy plus two more thirds.',
          'The strip is longer because a second copy extends past the first.'
        ][factor];
        const quarters=factors[factor]*3;
        desc+=' Each third of the original is 1/4 m.';
        eq+=' = '+quarters+'/4 m';
        if(actual!==1)eq+=(actual===0?' < ':' > ')+'3/4 m';
      }
    }
    report(desc,eq,split||factor>=0,feedback);
  }
  update(true); return ()=>{factor=-1;prediction=null;split=false;update(true);};
}

function mountRecipe({svg,actions,report}) {
  const pic=picture(svg,255,'Split a full recipe into halves and add an extra half batch');
  const px=(RIGHT-LEFT)/4;
  const x=n=>LEFT+n*px;
  const sizes=[.5,.5,1/3], starts=[0,1,2], destinations=[0,.5,1];
  const colors=[BLUE,'#fadbb2',GROUP];
  const h=21,full=8/3;
  let stage=0;
  function draw(cut,dock,join) {
    pic.clear();
    pic.text(LEFT,22,'Extra recipe · split every part',{bold:true});
    for(let i=0;i<3;i++) {
      pic.rect(x(starts[i]),32,2*sizes[i]*px,h,colors[i],INK);
      if (dock>0) pic.rect(x(starts[i]),32,sizes[i]*px,h,'white',GUIDE,'4 3');
      pic.line(x(starts[i]+sizes[i]),32,x(starts[i]+sizes[i]),32+h*cut,INK);
    }
    pic.text(LEFT,91,'Matching half · collect one half from each portion',{size:14});
    pic.text(LEFT,151,'One full batch · attach the extra half here',{size:14});
    for(let i=0;i<3;i++) {
      pic.rect(x(starts[i]),161,2*sizes[i]*px,h,colors[i],INK);
      const pos=lerp(lerp(starts[i],destinations[i],dock),full+destinations[i],join);
      const y=lerp(lerp(32,101,dock),161,join);
      if (dock>0) pic.rect(x(pos),y,sizes[i]*px,h,colors[i],INK);
      if (cut>0) pic.text(x(pos+sizes[i]/2),y+15,['A','B','C'][i],{size:12,anchor:'middle'});
    }
    ruler(pic,4,203,'cups');
  }
  const animation=motion(svg,draw);
  const next=button(actions,'',()=>{stage++;update();});
  const back=button(actions,'',()=>{stage--;update();});
  function update(jump=false){
    const steps=['Split one batch into two equal recipes','Collect one half of each portion','Add a half batch'];
    next.textContent=steps[stage]||'Full and half batches joined';next.disabled=stage===3;
    back.textContent=stage?'Undo · '+steps[stage-1]:'Undo';back.disabled=stage===0;
    const target=[1,2,3].map(i=>Number(stage>=i));
    if(jump)animation.jump(target);else animation.move(target);
    report(['Keep the full batch below and measure an extra half batch above.','Each full cup gives two half cups. Halving two thirds of a cup gives two pieces of one third cup each.','A and B are half cups. C is one third of a cup. The other pieces form a matching half.','The half batch docks at 2 2/3 cups. The joined end reaches four cups.'][stage],
      ['One full recipe = 2 2/3 cups','1/2 of 2 2/3 cups = 1/2 + 1/2 + 1/3 cup','1/2 + 1/2 + 1/3 = 1 1/3 cups','2 2/3 + 1 1/3 = 4 cups'][stage],stage>0);
  }
  update(true);return ()=>{stage=0;update(true);};
}

export function specifications(ui) {
  return {
    'partition-six': {
      title: 'Take three fourths of the starting amount',
      instruction: 'How much does one of four equal groups contain? Compare a full six liters with two thirds of a liter.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountFractionOf({svg, actions, report}, 0);
      },
    },
    'partition-thirds': {
      title: 'Build four equal groups',
      instruction: 'Where does each small piece come from? Follow the pieces into four equal groups, then measure three groups.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountFractionOf({svg, actions, report}, 1);
      },
    },
    'resize-strip': {
      // Keep the verdict directly beneath the two strips it compares.
      feedbackFirst: true,
      title: 'Predict the change in length',
      instruction: 'Choose a multiplier. How will the new strip compare with 3/4 m? Choosing a prediction reveals the scaled strip. Hide the comparison to predict again, or change the multiplier.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed, feedback) => {
          current.textContent = description;
          if (feedback) {
            const result = current.ownerDocument.createElement('strong');
            result.textContent = feedback;
            current.prepend(result, ' ');
          }
          equation.textContent = record;
          status.textContent = current.textContent + ' ' + record;
          setResetAvailable(changed);
        };
        return mountScale({svg, actions, report}, false);
      },
    },
    'rename-strip': {
      title: 'Rename three quarters in twelfths',
      instruction: 'Watch the fixed right edge as the marks change inside each quarter.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountScale({svg, actions, report}, true);
      },
    },
    'measure-recipe': {
      title: 'Add a half recipe to a full recipe',
      instruction: 'Which pieces make half a batch? Follow A, B and C into the joined recipe.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountRecipe({svg, actions, report});
      },
    }
  };
}
