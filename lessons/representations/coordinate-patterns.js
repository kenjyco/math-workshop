// The two map axes share one distance per unit. A pattern point uses the same
// convention, but each coordinate measures a counter rather than a distance.
const ink = '#243850', blue = '#145f70', rust = '#a14e20';
const mapX = value => 38 + 26 * value;
const mapY = value => 202 - 26 * value;
const pair = (x, y) => `(${x}, ${y})`;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function specifications(ui) {
  const {svg, element, button} = ui;
  function drawing(scene, width, height) {
    const frame = element(scene, 'div', 'representation-diagram');
    const art = svg(frame, 'svg', {viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true'});
    return {frame, art};
  }
  function line(g, x1, y1, x2, y2, stroke, width, dash = '') {
    return svg(g, 'line', {x1, y1, x2, y2, stroke, 'stroke-width': width, 'stroke-dasharray': dash});
  }
  function label(g, x, y, value, size = 11, anchor = 'start') {
    const t = svg(g, 'text', {x,y});
    t.style.cssText = `font-size:${size}px;text-anchor:${anchor};paint-order:stroke;stroke:white;stroke-width:3;stroke-linejoin:round`;
    t.textContent = value;
    return t;
  }
  function grid(art, garden = false) {
    const g = svg(art, 'g', {});
    for (let n = 0; n <= 6; n++) {
      line(g,mapX(n),mapY(0),mapX(n),mapY(6),'#c7d6d7',1);
      line(g,mapX(0),mapY(n),mapX(6),mapY(n),'#c7d6d7',1);
      if (n) {label(g,mapX(n),217,n,11,'middle'); label(g,29,mapY(n)+4,n,11,'end');}
    }
    line(g,38,202,208,202,ink,2);line(g,38,202,38,32,ink,2);
    svg(g,'path',{d:'M203 198l5 4-5 4 M34 37l4-5 4 5 M38 195h7v7',stroke:ink,fill:'none'});
    label(g,29,216,'0');label(g,12,19,garden ? 'North (m) · west fence' : 'y-axis · grid units');
    label(g,222,235,garden ? 'East (m) · south fence' : 'x-axis · grid units',11,'end');
  }
  function action(group, name, handler) {
    const b = button(group,'step',name);
    b.addEventListener('click',handler);
    return b;
  }
  function namedGroup(parent, title) {
    const g = element(parent,'div','representation-actions');
    g.setAttribute('role','group');g.setAttribute('aria-label',title);
    const caption = element(g,'strong','',title);
    caption.style.flexBasis = '100%';
    return g;
  }
  function announce(ctx, text, equation, changed, speak) {
    ctx.current.textContent=text;ctx.equation.textContent=equation;
    if (speak) ctx.status.textContent=text+' '+equation;
    ctx.setResetAvailable(changed);
  }
  function movePoint(ctx) {
    const {frame,art} = drawing(ctx.scene,240,240);
    // Only the point takes pointer capture. The rest of the grid still scrolls.
    art.removeAttribute('aria-hidden');
    art.setAttribute('role','group');art.setAttribute('aria-label','Move point P on the coordinate grid');
    grid(art);
    const guides=svg(art,'g',{'aria-hidden':'true'});
    const point=svg(art,'g',{tabindex:'0',role:'button','aria-label':'Point P. Use the arrow keys to move one grid unit.'});
    const hit=svg(point,'circle',{cx:0,cy:0,r:12,fill:'transparent'});
    svg(point,'circle',{cx:0,cy:0,r:5,fill:rust,stroke:'white','stroke-width':1.5});
    label(point,7,-7,'P',12);
    const moves=[['Left','ArrowLeft',-1,0],['Right','ArrowRight',1,0],['Down','ArrowDown',0,-1],['Up','ArrowUp',0,1]];
    let x=4,y=2;
    function paint(xx,yy) {
      const px=mapX(xx),py=mapY(yy);
      guides.replaceChildren();
      line(guides,38,202,px,202,rust,3);line(guides,px,202,px,py,rust,2.5,'5 2');
      line(guides,38,py,px,py,blue,2,'2 3');
      point.setAttribute('transform',`translate(${px} ${py})`);
    }
    const canMove=(dx,dy)=>x+dx>=0 && x+dx<=6 && y+dy>=0 && y+dy<=6;
    const controls=moves.map(([name,,dx,dy])=>action(ctx.actions,name+' 1 grid unit',()=>commit(x+dx,y+dy)));
    function commit(xx,yy,speak=true) {
      if (xx<0 || xx>6 || yy<0 || yy>6) return;
      ui.interrupt(frame);x=xx;y=yy;paint(x,y);
      const blocked=[];
      moves.forEach(([name,,dx,dy],i)=>{
        controls[i].disabled=!canMove(dx,dy);
        if (controls[i].disabled) blocked.push(name.toLowerCase());
      });
      const limit=blocked.length ? ' At the edge you cannot move '+blocked.join(' or ')+'.' : '';
      const zero=(x===0?' The horizontal guide has zero length.':'')+(y===0?' The vertical guide has zero length.':'');
      announce(ctx,`P is ${x} grid units right and ${y} grid units up from the origin.${zero}${limit}`,`P = ${pair(x,y)}`,x!==4 || y!==2,speak);
      point.setAttribute('aria-label',`Point P at ${pair(x,y)}. Use the arrow keys to move one grid unit.`);
    }
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(art.getScreenCTM().inverse());
    const snapped=(p,offset={x:0,y:0})=>[
      ui.clamp(Math.round((p.x-offset.x-38)/26),0,6),ui.clamp(Math.round((202-p.y+offset.y)/26),0,6)];
    ui.grip(point,e=>{
      const p=local(e);
      return {x:p.x-mapX(x),y:p.y-mapY(y)};
    },[art],{
      preview(offset,e,moved) {
        if (!moved) return;
        const [a,b]=snapped(local(e),offset);
        paint(a,b);ctx.describePreview('P '+pair(a,b)+' · release to place the point.');
      },
      clear() {paint(x,y);ctx.describePreview('');},
      finish(offset,e,moved) {
        // A touch browser can assign a neighboring intersection to P's
        // expanded hit region. Use the actual tap position in that case.
        // During a drag, keep the original offset from the point's center.
        const [a,b]=snapped(local(e),moved ? offset : undefined);
        if (a!==x || b!==y) commit(a,b);
      }
    });
    point.addEventListener('keydown',e=>{
      const move=moves.find(([,key])=>key===e.key);
      if (move) {e.preventDefault();if(canMove(move[2],move[3]))commit(x+move[2],y+move[3]);}
    });
    art.addEventListener('click',e=>{
      if (point.contains(e.target)) return;
      const p=local(e);
      if (p.x>=35 && p.x<=197 && p.y>=43 && p.y<=205)commit(...snapped(p));
    });
    // The drawing has 240 units across. Scale only the invisible hit circle
    // so its radius stays at least 22 screen pixels, even during reflow.
    const hitRadius='max(8px, calc(22px * (240px / 100cqw)))';
    if (CSS.supports('r',hitRadius)) {
      frame.style.containerType='inline-size';
      hit.style.r=hitRadius;
    } else if ('ResizeObserver' in window) new ResizeObserver(()=>{
      const scale=art.getScreenCTM()?.a;
      if (scale>0)hit.setAttribute('r',Math.max(8,22/scale));
    }).observe(art);
    commit(4,2,false);
    return ()=>commit(4,2);
  }
  function garden(ctx) {
    const {art}=drawing(ctx.scene,240,240);
    grid(art,true);
    const guides=svg(art,'g',{}),marks=svg(art,'g',{});
    const markers=[['Bean',2,5],['Pea',5,5],['Herb',5,2]];
    const choices=markers.map(([s])=>s).concat(['Use Pea’s row','Use Pea’s column']);
    const buttons=[],groups=[namedGroup(ctx.scene,'Choose a garden marker'),namedGroup(ctx.scene,'Compare distances')];
    const descriptions=markers.map(([s,x,y])=>[`${s} lies ${x} m east of the west fence and ${y} m north of the south fence.`,`${s} = ${pair(x,y)} meters (east, north)`]);
    descriptions.push(['Bean and Pea are both 5 m north. Follow the three 1 m intervals east from Bean to Pea.','5 m − 2 m = 3 m east'],['Pea and Herb are both 5 m east. Follow the three 1 m intervals south from Pea to Herb.','5 m − 2 m = 3 m south']);
    function show(i,speak=true) {
      guides.replaceChildren();marks.replaceChildren();
      if(i<3) {
        const [,x,y]=markers[i];
        line(guides,mapX(x),mapY(y),38,mapY(y),blue,2,'4 3');
        line(guides,mapX(x),mapY(y),mapX(x),202,rust,2,'3 3');
      } else {
        for(let j=0;j<3;j++) {
          const horizontal=i===3;
          const sx=mapX(horizontal?2+j:5),sy=mapY(horizontal?5:5-j);
          const dx=horizontal?26:0,dy=horizontal?0:26;
          line(guides,sx,sy,sx+dx,sy+dy,blue,3);
          svg(guides,'path',{d:horizontal?`M ${sx+12} ${sy-3}l4 3-4 3`:`M ${sx-3} ${sy+12}l3 4 3-4`,stroke:ink,fill:'none'});
        }
      }
      markers.forEach(([name,x,y],j)=>{
        const px=mapX(x),py=mapY(y);
        if(j===i)svg(marks,'circle',{cx:px,cy:py,r:8,stroke:rust,'stroke-width':2,fill:'white'});
        if (j===0) svg(marks,'circle',{cx:px,cy:py,r:3.7,fill:blue});
        if (j===1) svg(marks,'rect',{x:px-3.7,y:py-3.7,width:7.4,height:7.4,fill:ink});
        if (j===2) svg(marks,'path',{d:`M${px} ${py-5}l5 9h-10z`,fill:blue});
        label(marks,px+5,py-8,name);
      });
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      announce(ctx,...descriptions[i],i!==0,speak);
    }
    choices.forEach((name,i)=>buttons.push(action(groups[i<3?0:1],i<3?'Locate '+name:name,()=>show(i))));
    show(0,false);
    return ()=>show(0);
  }
  function patterns(ctx) {
    const {art}=drawing(ctx.scene,300,380);
    svg(art,'image',{href:'../examples/grade-5/button-graph-paper.svg',width:300,height:380});
    const guide=svg(art,'g',{});
    const points=Array.from({length:5},(_,i)=>{
      const g=svg(art,'g',{'data-press':i});
      // Place each group at its own press. The group persists across start changes.
      const mark=svg(g,'path',{stroke:blue,'stroke-width':1.6});
      // A later press projects straight down through the previous label.
      // Leave a break for its comma without moving either dot.
      svg(g,'rect',{x:18,y:-17,width:8,height:15,fill:'white'});
      const t=label(g,8,-6,'',12);
      return {g,mark,t};
    });
    const recordView=element(ctx.scene,'div','table-scroll');
    // New rows grow below the choices and press buttons.
    ctx.equation.after(recordView);
    recordView.tabIndex=0;
    recordView.setAttribute('role','region');
    recordView.setAttribute('aria-label','Recorded button counts');
    const table=element(recordView,'table','');
    element(table,'caption','','Recorded button counts');
    const head=element(element(table,'thead',''),'tr','');
    for (const name of ['Presses','A','B','(A, B)']) element(head,'th','',name).scope='col';
    const body=element(table,'tbody','');
    const start=namedGroup(ctx.scene,'Choose B’s starting count');
    let press=0,offset=0;
    const controls=[0,2].map(v=>action(start,v?'B starts with 2':'B starts at zero',()=>record(press,v)));
    const next=action(ctx.actions,'Add 2 to A and 6 to B',()=>record(press+1,offset));
    const prev=action(ctx.actions,'Undo one press',()=>record(press-1,offset));
    function record(n,h,speak=true,immediate=false) {
      if(n<0 || n>4)return;
      const old=press,changed=h!==offset;
      press=n;offset=h;
      body.replaceChildren();guide.replaceChildren();
      const cx=50+22*n,cy=344-11*(h+6*n);
      line(guide,50,cy,cx,cy,rust,1.5,'4 3');line(guide,cx,cy,cx,344,rust,1.5,'4 3');
      points.forEach(({g,mark,t},i)=>{
        const x=50+22*i,y=344-11*(h+6*i);
        const before=getComputedStyle(g).transform;
        g.getAnimations().forEach(a=>a.cancel());
        g.style.display=i<=n?'':'none';
        if(i>n)return;
        const after=`translate(${x}px, ${y}px)`;
        g.style.transform=after;
        mark.setAttribute('d',h?'M0 -4 L4 0 0 4 -4 0Z':'M0 -4a4 4 0 1 1 -.01 0Z');
        mark.setAttribute('fill',h?'white':blue);
        t.textContent=pair(2*i,6*i+h);
        if (!immediate && !reduced()) {
          if (changed && i<=old && before!=='none') g.animate([{transform:before},{transform:after}],{duration:350,easing:'ease-in-out'});
          else if(i>old) g.animate([{opacity:0},{opacity:1}],{duration:250});
        }
        const tr=element(body,'tr','');
        for(const s of [i,2*i,6*i+h,t.textContent])element(tr,'td','',String(s));
        if(i===n) {tr.style.fontWeight='700';tr.setAttribute('aria-current','step');}
      });
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j*2===h)));
      prev.disabled=n===0;next.disabled=n===4;
      const limit=n===0?' This is the start row. Add a press to record another pair.':n===4?' Four presses have been recorded. Undo one to go back.':'';
      const relation=h?'B has two extra buttons beyond three times A.':'B has three times as many buttons as A.';
      announce(ctx,`Press ${n}. ${relation}${limit}`,`${pair(2*n,h+6*n)} = (${2*n} A buttons, ${h+6*n} B buttons)`,n!==0||h!==0,speak);
    }
    record(0,0,false,true);
    return ()=>record(0,0,true,true);
  }
  return {
    'move-a-point':{title:'Place point P on the grid',instruction:'Which coordinate changes if P moves up? Drag P, tap an intersection, use the arrow keys on P, or move one grid unit with a button.',setup:movePoint},
    'choose-a-marker':{title:'Read a marker from both fences',instruction:'Choose a marker to follow its two guides. Then compare the three-meter trips along Pea’s row and column.',setup:garden},
    'record-matched-presses':{title:'Record both counters',instruction:'Predict the next pair. Add a press to record its dot and row. Change B’s starting count and follow the dots that came from the same presses.',setup:patterns}
  };
}
