export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  const turn=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const pair=p=>'('+p.map(v=>Math.round(v)).join(', ')+')';
  function sheet(ctx,project) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 409','aria-hidden':'true'});
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const title=text(176,24,''),note=text(176,392,'');
    function polygon(fill,stroke,dash='none') {
      const p=svg(g,'polygon',{stroke,fill,'stroke-width':2.5,'stroke-dasharray':dash});
      return pts=>p.setAttribute('points',pts.map(project).join(' '));
    }
    function mark() {
      const dot=svg(g,'circle',{r:6,fill:'#ffe0bc',stroke:ink,'stroke-width':2});
      return p=>{const [cx,cy]=project(p);setAttributes(dot,{cx,cy})};
    }
    function action(name,handler) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',handler);
      return b;
    }
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math.replaceAll('-','−');
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+ctx.equation.textContent;
    }
    // Express progress in whole motions. A reversal starts at the visible position.
    let position=0,frame;
    function move(goal,animate,draw,settled) {
      cancelAnimationFrame(frame);
      const start=position,begin=performance.now();
      if(!animate||goal===start||matchMedia('(prefers-reduced-motion: reduce)').matches) {
        position=goal;
        draw(goal,false);
        settled();
        return;
      }
      function advance(now) {
        const t=Math.min(1,Math.max(0,now-begin)/(950*Math.max(.18,Math.abs(goal-start))));
        position=t===1?goal:start+(goal-start)*t*t*(3-2*t);
        draw(position,t<1);
        if(t<1)frame=requestAnimationFrame(advance);else settled();
      }
      ctx.setResetAvailable(true);
      advance(begin);
    }
    return {g,text,title,note,polygon,mark,action,report,move};
  }
  function grid(ctx,brace) {
    const project=([x,y])=>[183+36*(x-(brace?3:0)),194-36*y];
    const {g,text,title,note,polygon,mark,action,report,move}=sheet(ctx,project);
    for(let i=-4;i<=4;i++){
      const n=brace?i+3:i;
      const [x,y]=project([n,i]);
      svg(g,'line',{x1:x,x2:x,y1:50,y2:338,stroke:n?'#c5d4dc':ink,'stroke-width':n?1:2});
      svg(g,'line',{x1:39,x2:327,y1:y,y2:y,stroke:i?'#c5d4dc':ink,'stroke-width':i?1:2});
      text(x,362,String(n).replace('-','−'));
      text(18,y+5,String(i).replace('-','−'));
    }
    text(342,199,'x');text(project([0,0])[0],44,'y');
    const base=brace?[[0,0],[6,0],[2,3]]:[[1,0],[3,0],[1,2]];
    const start=polygon('none',ink,'2 4'),shape=polygon('#d3ede9',teal),target=polygon('none',rust,'7 5');
    const corner=brace?null:polygon('none',ink),dot=mark();
    start(base);
    let mode=0,step=0;
    const names=brace?['Target D','Target E']:['Three motions','Horizontal stretch'];
    const choices=names.map((s,i)=>action(s,()=>{if(i!==mode)show(i,0);}));
    const back=action('Back one move',()=>show(mode,step-1,true,true));
    const next=action('',()=>show(mode,step+1,true,true));
    function show(i,k,announce=true,animate=false) {
      mode=i;step=k;
      const actions=brace?['Fold across AB']:i?['Double x']:['Turn 90° left','Flip across x-axis','Slide right 3, up 4'];
      const last=actions.length;
      function map([x,y],t) {
        if(brace)return [x,y*Math.cos(Math.PI*t)];
        if(i)return [x*(1+t),y];
        if(t<1)return turn([x,y],Math.PI*t/2);
        if(t<2)return [-y,x*Math.cos(Math.PI*(t-1))];
        return [-y+3*(t-2),-x+4*(t-2)];
      }
      const image=t=>base.map(p=>map(p,t));
      const finish=image(last);
      if(brace&&i)finish[2]=[3,-3];
      // The stretched x coordinate reaches six. Use the wider positive side of the grid.
      const offset=!brace&&i?2:0;
      const plot=pts=>pts.map(([x,y])=>[x-offset,y]);
      const labels=[...g.querySelectorAll('text[y="362"]')];
      labels.forEach((l,j)=>l.textContent=String(j-4+(brace?3:offset)).replace('-','−'));
      const axis=[...g.querySelectorAll('line')].filter(l=>l.getAttribute('x1')===l.getAttribute('x2'));
      axis.forEach((l,j)=>{
        const zero=j===4-(brace?3:offset);
        setAttributes(l,{stroke:zero?ink:'#c5d4dc','stroke-width':zero?2:1});
      });
      g.querySelector('text[y="44"]').setAttribute('x',project([-offset,0])[0]);
      start(plot(base));target(plot(finish));
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      back.disabled=k===0;next.disabled=k===last;
      next.textContent=actions[k]||'At end';
      if(animate)report('Moving to step '+k+'.',names[i],true,true);
      move(k,animate,(t,moving)=>{
        const points=plot(image(t));
        shape(points);
        dot(points[brace?2:0]);
        if(corner){
          // This is a right-angle symbol, not a second shape to be stretched.
          const end=1+.36/(i?1+t:1);
          corner(plot([[1,0],[end,0],[end,.36],[1,.36]].map(p=>map(p,t))));
        }
        const folding=brace||(!i&&t>1&&t<2);
        title.textContent=names[i]+(moving?' · moving':'');
        note.textContent=moving&&folding?'Tilted paper seen from above':
          brace?'Base AB = 6':i?(moving?'AB ≈ '+(2+2*t).toFixed(1):'AB = '+(2+2*t))+', AC = 2':'AB = AC = 2';
      },()=>{
        const words=brace?(k?i?'Miss. C lands one unit left of E.':'Match. C lands on D.':'Predict the image of C.'):
          k===0?'Start at A, the marked point.':i?'Unequal legs. Angle B is smaller.':actions[k-1]+'. Both legs still measure 2.';
        const math=image(k).map((p,j)=>'ABC'[j]+pair(p)).join('  ');
        report(words,math,i!==0||k!==0,announce);
      });
    }
    show(0,0,false);
    return ()=>show(0,0);
  }
  function test(ctx) {
    const project=([x,y])=>[176+x,196-y];
    const {g,title,note,polygon,mark,action,report,move}=sheet(ctx,project);
    const tiles=[
      [[-99,53],[99,53],[99,-53],[-99,-53]],
      [[-65,52],[115,52],[65,-52],[-115,-52]],
      [[-60,52],[60,52],[108,-52],[-108,-52]],
      Array.from({length:6},(_,i)=>turn([0,118],-i*Math.PI/3))
    ];
    const shape=polygon('#d3ede9',teal),original=polygon('none',rust,'7 4');
    const mirror=svg(g,'line',{stroke:ink,'stroke-width':2,'stroke-dasharray':'4 3'});
    svg(g,'circle',{cx:176,cy:196,r:3,fill:ink});
    const dot=mark();
    let tile=0,kind=0,end=0;
    const names=['Rectangle','Parallelogram','Trapezoid','Hexagon'];
    const tests=['Turn 60°','Turn 90°','Turn 180°','Vertical mirror','Horizontal mirror'];
    const choices=names.map((s,i)=>action(s,()=>{if(i!==tile)show(i,kind,0);}));
    const motions=tests.map((s,j)=>action(s,()=>{if(j!==kind)show(tile,j,0);}));
    const apply=action('',()=>show(tile,kind,1-end,true,true));
    function show(i,j,k,announce=true,animate=false) {
      tile=i;kind=j;end=k;
      const points=tiles[i],fold=j>=3;
      function image(t){
        return points.map(([x,y])=>fold?
          [j===3?x*Math.cos(t*Math.PI):x,j===4?y*Math.cos(t*Math.PI):y]:
          turn([x,y],t*Math.PI*[1/3,.5,1][j]));
      }
      const fits=image(1).every(([u,v])=>points.some(([x,y])=>Math.hypot(x-u,y-v)<1e-6));
      original(points);
      setAttributes(mirror,{visibility:fold?'visible':'hidden',x1:j===3?176:30,x2:j===3?176:322,y1:j===3?50:196,y2:j===3?342:196});
      choices.forEach((b,m)=>b.setAttribute('aria-pressed',String(i===m)));
      motions.forEach((b,m)=>b.setAttribute('aria-pressed',String(j===m)));
      apply.textContent=k?'Undo motion':'Try motion';
      const name=names[i]+' · '+tests[j];
      if(animate)report(name,'Moving',true,true);
      move(k,animate,(t,moving)=>{
        const pts=image(t);
        shape(pts);dot(pts[0]);
        title.textContent=names[i];
        note.textContent=moving&&fold?'Tilted paper seen from above':tests[j];
      },()=>report(name,k?fits?'All edges match. Symmetry.':'Outlines differ. No symmetry.':'Will every edge match?',!!(i||j||k),announce));
    }
    show(0,0,0,false);
    return ()=>show(0,0,0);
  }
  return {
    travel:{title:'Trace a route',instruction:'Move the solid triangle toward the long dashes. Follow A and its right angle. Compare a stretch on a grid shifted to show x = 6.',setup:ctx=>grid(ctx,false)},
    fold:{title:'Reflect the brace',instruction:'Choose a dashed target. Fold across the horizontal base and follow C. Changing targets returns the brace to the start.',setup:ctx=>grid(ctx,true)},
    test:{title:'Test the outline',instruction:'Choose a tile and a motion, then try it. Turns are counterclockwise about the center dot. Ignore the moving corner dot. Each new choice restores the tile.',setup:test}
  };
}
