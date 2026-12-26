// Keep a fixed scale for each comparison, including the shorter filling time.
export function specifications({element, button, svg, setAttributes, grip, interrupt}) {
  const ink = '#223950', teal = '#08656b', rust = '#944714', pale = '#d3ede9', sand = '#ffe0bc';
  const signed = n => String(n).replace('-', '−');
  function drawing(ctx,height) {
    const frame = element(ctx.scene,'div','representation-diagram');
    return svg(frame,'svg',{viewBox:'0 0 320 '+height,'aria-hidden':'true'});
  }
  function label(g,x,y,value) {
    const t = svg(g,'text',{x,y});
    t.textContent = value;
    return t;
  }
  const line = (g,x1,y1,x2,y2,stroke=ink,width=2) =>
    svg(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':width});
  const rect = (g,x,y,width,height,fill) => svg(g,'rect',{x,y,width,height,fill,stroke:ink});
  function action(ctx,text,fn) {
    const b = button(ctx.actions,'step',text);
    b.addEventListener('click',fn);
    return b;
  }
  function report(ctx,words,math,changed,announce) {
    ctx.current.textContent = words;
    ctx.equation.textContent = math;
    ctx.setResetAvailable(changed);
    if (announce) ctx.status.textContent = words+' '+math;
  }
  // Transform the counted pieces themselves. Reverse from the current pose.
  function slide(group,x,y,animate) {
    const pose = getComputedStyle(group).transform;
    for (const a of group.getAnimations()) a.cancel();
    group.style.transform = 'translate('+x+'px,'+y+'px)';
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      group.animate([{transform:pose},{transform:group.style.transform}],{duration:450,easing:'ease-in-out'});
    }
  }
  function separate(ctx) {
    const art = drawing(ctx,188);
    const plain = svg(art,'g',{}), ends = svg(art,'g',{});
    const tiles = Array.from({length:6},(_,i)=> {
      const column = svg(plain,'g',{});
      for (let j=0;j<3;j++) rect(column,12+32*i,42+32*j,32,32,pale);
      return column;
    });
    for (let j=0;j<3;j++) for (let i=0;i<2;i++) {
      rect(ends,32*i,42+32*j,32,32,sand);
      svg(ends,'circle',{cx:16+32*i,cy:58+32*j,r:4,fill:rust});
    }
    const plainCount = label(plain,0,25,'');
    const endCount = label(ends,32,25,'2 ends');
    const count = label(art,160,174,'');
    let x = 4, split = false;
    const fewer = action(ctx,'One less per row',()=>draw(x-1,split));
    const more = action(ctx,'One more per row',()=>draw(x+1,split));
    const cut = action(ctx,'',()=>draw(x,!split,true,true));
    function draw(n,apart,announce=true,animate=false) {
      x=n;
      split=apart;
      fewer.disabled = n===1;
      more.disabled = n===6;
      cut.textContent = apart?'Join the rows':'Separate the ends';
      tiles.forEach((column,i)=>column.setAttribute('visibility',i<n?'visible':'hidden'));
      plainCount.setAttribute('x',12+16*n);
      plainCount.textContent = n===1?'1':n+' plain';
      endCount.textContent = n===1?'2':'2 ends';
      slide(ends,12+32*n+(apart?36:0),0,animate);
      const total = 3*(n+2);
      count.textContent = (apart?'3 × '+n+' + 3 × 2':'3 × ('+n+' + 2)')+' = '+total;
      report(ctx,apart?'The '+3*n+' plain tiles separate from six marked ends. All three rows contributed a pair.':
        'Each of three rows contains '+n+' plain '+(n===1?'tile':'tiles')+' and two marked ends.',
        'x = '+n+'. '+(apart?'3x + 6':'3(x + 2)')+' = '+total,n!==4||apart,announce);
    }
    draw(4,false,false);
    return ()=>draw(4,false);
  }
  function remove(ctx) {
    const art = drawing(ctx,235);
    label(art,160,20,'Each cell = ¼ m');
    const cutoffs = svg(art,'g',{});
    for (const y of [37,103]) {
      for (let i=0;i<17;i++) {
        const x = 24+16*i;
        rect(i<11?art:cutoffs,x,y,16,31,i<11?pale:sand);
        if (i>=11) line(cutoffs,x+4,y+20,x+12,y+11,rust);
      }
    }
    label(art,112,89,'x meters');
    const known = label(art,112,155,'');
    const still = label(art,248,89,'1.5 m');
    const taken = label(art,248,155,'1.5 m');
    const key = label(art,160,221,'');
    let apart = false;
    const undo = action(ctx,'',()=>draw(!apart,true,true));
    function draw(split,announce=true,animate=false) {
      apart = split;
      slide(cutoffs,split?16:0,split?45:0,animate);
      still.setAttribute('visibility',split?'hidden':'visible');
      taken.setAttribute('visibility',split?'hidden':'visible');
      known.textContent = split?'2.75 m':'4.25 − 1.5';
      key.textContent = split?'Set aside 6 cells twice':'17 cells on each side';
      undo.textContent = split?'Restore both pieces':'Subtract 1.5 m on both sides';
      report(ctx,split?'Eleven quarters remain on each side. Each detached piece contains six quarters.':
        'The two tapes match. Each includes six quarter meters at the right.',
        split?'x = 4.25 − 1.5 = 2.75':'x + 1.5 = 4.25',split,announce);
    }
    draw(false,false);
    return ()=>draw(false);
  }
  function probe(ctx) {
    const art = drawing(ctx,180);
    art.setAttribute('role','group');
    art.setAttribute('aria-label','Temperature line in half degrees');
    art.removeAttribute('aria-hidden');
    art.style.cssText = 'user-select:none;-webkit-user-select:none';
    const plot = svg(art,'g',{'aria-hidden':'true'});
    const X = n=>160+43*n;
    const rule = label(plot,160,21,'');
    line(plot,9,92,311,92);
    for (let i=-6;i<=6;i++) {
      const a = X(i/2), h = i%2?5:9;
      line(plot,a,92-h,a,92+h);
      if (!(i%2)) label(plot,a,123,signed(i/2));
    }
    label(plot,160,161,'Temperature (°C)');
    const ray = line(plot,0,92,0,92,teal,6);
    const tip = svg(plot,'path',{fill:'none',stroke:teal,'stroke-width':4});
    const end = svg(plot,'circle',{cy:92,r:8,fill:'white',stroke:teal,'stroke-width':3});
    const mark = svg(art,'g',{tabindex:0,role:'slider','aria-label':'Test temperature in degrees Celsius',
      'aria-valuemin':-3,'aria-valuemax':3});
    const hit = svg(mark,'circle',{cx:0,cy:60,r:24,fill:'transparent'});
    art.parentElement.style.containerType = 'inline-size';
    const radius = 'max(12px, calc(24px * (320px / 100cqw)))';
    if (CSS.supports('r',radius)) hit.style.r=radius;
    else new ResizeObserver(()=>{
      const scale = art.getScreenCTM()?.a;
      if (scale>0) hit.setAttribute('r',Math.max(12,24/scale));
    }).observe(art);
    svg(mark,'path',{d:'M -8 59 H 8 L 0 75 Z',fill:rust});
    const value = label(mark,0,50,'');
    let c = -1, t = -1.5, d = -1;
    const lower = action(ctx,'Test ½° colder',()=>draw(t-.5,c,d));
    const raise = action(ctx,'Test ½° warmer',()=>draw(t+.5,c,d));
    const flip = action(ctx,'',()=>draw(t,c,-d));
    const bounds = [-1,0,1].map(n=>action(ctx,'Cutoff '+signed(n)+'°',()=>draw(t,n,d)));
    function draw(test,bound,direction,announce=true) {
      interrupt(ctx.scene);
      t=test;
      mark.setAttribute('aria-valuenow',t);
      c=bound;
      d=direction;
      const symbol = d<0?' < ':' > ', right = X(c), far = 160+150*d;
      const pass = d*(t-c)>0;
      rule.textContent = 'Alarm for t'+symbol+signed(c);
      setAttributes(ray,{x1:right,x2:far});
      tip.setAttribute('d','M '+(far-12*d)+' 84 L '+far+' 92 L '+(far-12*d)+' 100');
      end.setAttribute('cx',right);
      place(t);
      lower.disabled = t===-3;
      raise.disabled = t===3;
      flip.textContent = d<0?'Test above instead':'Test below instead';
      bounds.forEach((b,i)=>b.setAttribute('aria-pressed',String(i-1===c)));
      report(ctx,t===c?'Silent. The open circle excludes the cutoff.':
        pass?'Alarm. The pointer is over the marked ray.':'Silent. The pointer lies outside the marked ray.',
        signed(t)+symbol+signed(c)+(pass?' is true.':' is false.'),c!==-1||t!==-1.5||d!==-1,announce);
    }
    function place(n) {
      mark.setAttribute('transform','translate('+X(n)+' 0)');
      value.textContent = signed(n);
    }
    const local = e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(art.getScreenCTM().inverse());
    const snap = x=>Math.min(3,Math.max(-3,Math.round((x-160)/21.5)/2));
    grip(mark,e=>local(e).x-X(t),[art],{
      preview(offset,e,moved) {
        if (!moved) return;
        const n = snap(local(e).x-offset);
        place(n);
        ctx.describePreview(signed(n)+' °C. Release to test.');
      },
      clear() { place(t); ctx.describePreview(''); },
      finish(offset,e,moved) { draw(snap(local(e).x-(moved?offset:0)),c,d); }
    });
    mark.addEventListener('keydown',e=>{
      const choices = {ArrowUp:t+.5,ArrowRight:t+.5,ArrowDown:t-.5,ArrowLeft:t-.5,Home:-3,End:3};
      if (!Object.hasOwn(choices,e.key)) return;
      e.preventDefault();
      draw(Math.min(3,Math.max(-3,choices[e.key])),c,d);
    });
    art.addEventListener('click',e=>{
      if (mark.contains(e.target)) return;
      const p = local(e);
      if (Math.abs(p.y-92)<=25) draw(snap(p.x),c,d);
    });
    draw(-1.5,-1,-1,false);
    return ()=>draw(-1.5,-1,-1);
  }
  function fill(ctx) {
    const art = drawing(ctx,332);
    const X = t=>34+48*t, Y = v=>238-14*v;
    label(art,80,21,'Volume (L)');
    label(art,275,21,'Tank');
    for (let i=0;i<=14;i+=2) {
      line(art,34,Y(i),226,Y(i),i?'#b1c8cc':ink,i?1:2);
      label(art,15,Y(i)+5,i);
    }
    for (let i=0;i<=4;i++) {
      line(art,X(i),42,X(i),238,i?'#b1c8cc':ink,i?1:2);
      label(art,X(i),260,i);
    }
    label(art,130,282,'Time (min)');
    const graph = line(art,34,0,0,42,teal,4);
    const water = rect(art,252,0,48,0,pale);
    rect(art,252,42,48,196,'none');
    for (let i=0;i<=14;i++) line(art,252,Y(i),i%2?257:262,Y(i),ink,1);
    const level = line(art,0,0,300,0,rust,2);
    const time = line(art,0,0,0,238,rust,2);
    for (const l of [level,time]) l.setAttribute('stroke-dasharray','5 3');
    const point = svg(art,'circle',{r:7,fill:rust,stroke:'white','stroke-width':2});
    const row = label(art,160,317,'');
    let t=2, start=2;
    const less = action(ctx,'Back ½ min',()=>draw(t-.5,start));
    const more = action(ctx,'Forward ½ min',()=>draw(t+.5,start));
    const change = action(ctx,'',()=>draw(t,7-start));
    function draw(minute,initial,announce=true) {
      start=initial;
      const last=(14-start)/3;
      t=Math.min(minute,last);
      const v=start+3*t;
      setAttributes(graph,{x2:X(last),y1:Y(start)});
      setAttributes(level,{x1:X(0),y1:Y(v),y2:Y(v)});
      setAttributes(time,{x1:X(t),x2:X(t),y1:Y(v)});
      setAttributes(point,{cx:X(t),cy:Y(v)});
      setAttributes(water,{y:Y(v),height:14*v});
      row.textContent = t+' min   →   '+v+' L';
      change.textContent = 'Start with '+(7-start)+' L';
      less.disabled = t===0;
      more.disabled = t===last;
      report(ctx,(minute>last?'Time moved back to the new stopping point. ':'')+
        'Point ('+t+', '+v+'). '+start+' liters to begin with and '+3*t+' liters added.'+
        (t===last?' Full. The pump stops.':''),
        'V = '+start+' + 3 × '+t+' = '+v+' L',t!==2||start!==2,announce);
    }
    draw(2,2,false);
    return ()=>draw(2,2);
  }
  return {
    separate:{title:'Split a tile order',instruction:'Separate the two ends of every row. Change the plain section and see which count stays the same.',setup:separate},
    remove:{title:'Keep the two lengths equal',instruction:'Predict how many cells will remain. Take the marked piece from each tape, then put both back.',setup:remove},
    probe:{title:'Test a temperature',instruction:'Drag the pointer, tap the line or step by half a degree. Try the cutoff itself. Reverse the rule or change the cutoff.',setup:probe},
    fill:{title:'Follow the water level',instruction:'Step between the minute marks. Change the initial amount and compare when the tank fills.',setup:fill}
  };
}
