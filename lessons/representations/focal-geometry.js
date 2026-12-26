export function specifications({element,button,svg,setAttributes,grip,interrupt}) {
  const ink='#223950',teal='#08656b',rust='#944714',gold='#ffe0bc';
  function label(g,x,y,s=''){
    const n=svg(g,'text',{x,y});
    n.textContent=s;
    return n;
  }
  function action(ctx,s,fn){
    const b=button(ctx.actions,'step',s);
    b.addEventListener('click',fn);
    return b;
  }
  function tangents(ctx){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 459','aria-hidden':'true'});
    const o=[124,212],p=[304,212],m=[214,212],h=90*Math.sqrt(3);
    const paths=Array.from({length:13},()=>svg(g,'path',{fill:'none'}));
    const dot=(x,y)=>svg(g,'circle',{cx:x,cy:y,r:4.5,fill:gold,stroke:ink,'stroke-width':2});
    svg(g,'circle',{cx:124,cy:212,r:108,fill:'none',stroke:ink,'stroke-width':2});
    dot(...o);dot(...p);label(g,105,217,'O');label(g,322,217,'P');
    const mid=[dot(...m),label(g,197,236,'M')];
    const contacts=[-1,1].map(s=>[188.8,212+s*86.4]);
    const marks=contacts.flatMap(([x,y],i)=>[dot(x,y),label(g,x-6,y+(i?39:-27),i?'U':'T')]);
    const tip=dot(0,0),note=label(g,176,433);
    const steps=['Strike equal arcs','Bisect OP','Draw diameter circle','Join radii','Draw both tangents'];
    const notes=['OP = 10 cm','Both openings are OP','OM = MP = 5 cm','∠OTP = ∠OUP = 90°','OT = OU = 6 cm','PT = PU = 8 cm'];
    const words=['Start with a circle of radius 6 cm and an exterior point P.','Each crossing is equally far from O and P.','The line through the crossings finds midpoint M.','The circle about M through P also passes through O. Its crossings with the given circle are T and U.','These two radii meet the future tangents at right angles.','The right angles over diameter OP guarantee tangency.'];
    let step=0,pos=0,frame;
    const back=action(ctx,'Back one step',()=>show(step-1));
    const next=action(ctx,'',()=>show(step+1));
    function draw(t){
      pos=t;
      const part=j=>Math.max(0,Math.min(1,t-j));
      let n=0;
      function line(points,color=ink,dash='none',width=2){
        setAttributes(paths[n++],{d:'M'+points.join(' L'),stroke:color,'stroke-dasharray':dash,'stroke-width':width});
      }
      function segment(a,b,f,color,dash,w){
        if(f)line([a,a.map((z,i)=>z+f*(b[i]-z))],color,dash,w);
      }
      segment(o,p,1,ink,'5 4');
      for(const s of [-1,1])for(const k of [-1,1]){
        const f=part(0),x=k<0?124:304;
        if(f)line(Array.from({length:36},(_,j)=>{
          const a=Math.PI/3-.16+.32*f*j/35;
          return [x-k*180*Math.cos(a),212+s*180*Math.sin(a)];
        }),rust);
      }
      segment([214,212-h-16],[214,212+h+16],part(1),teal,'4 3');
      const arc=part(2);
      if(arc){
        const points=Array.from({length:241},(_,j)=>[214+90*Math.cos(arc*j*Math.PI/120),212+90*Math.sin(arc*j*Math.PI/120)]);
        line(points,teal);
        if(arc<1){
          const [cx,cy]=points[240];
          line([m,[cx,cy]],teal,'4 4');
          setAttributes(tip,{cx,cy});
        }
      }
      tip.setAttribute('visibility',arc>0&&arc<1?'visible':'hidden');
      for(const [i,a] of contacts.entries()){
        const s=i?1:-1,[x,y]=a;
        segment(o,a,part(3));
        segment([p[0]+16,p[1]-12*s],[x-16,y+12*s],part(4),rust,'none',3);
        if(t>=5)line([[x-9,y-s*12],[x+3,y-s*21],[x+12,y-s*9]]);
      }
      for(const path of paths.slice(n))path.setAttribute('d','');
      mid[0].setAttribute('visibility',t>=2?'visible':'hidden');
      mid[1].setAttribute('visibility',t===2||t>=3?'visible':'hidden');
      for(const el of marks)el.setAttribute('visibility',t>=3?'visible':'hidden');
      note.textContent=notes[Math.floor(t)];
    }
    function show(k,animate=true,announce=true){
      cancelAnimationFrame(frame);
      const start=pos,begin=performance.now();
      step=k;
      back.disabled=!k;next.disabled=k===steps.length;
      next.textContent=steps[k]||'Complete';
      function report(w,e,changed){
        ctx.current.textContent=w;ctx.equation.textContent=e;ctx.setResetAvailable(changed);
        if(announce)ctx.status.textContent=w+' '+e;
      }
      function finish(){draw(k);report(words[k],notes[k],k!==0)}
      if(!animate||k===start||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
      report('Tracing toward step '+k+'.','OP = 10 cm',true);
      function advance(now){
        const f=Math.max(0,now-begin)/(940*Math.max(.15,Math.abs(k-start)));
        if(f>=1){finish();return}
        draw(start+f*(k-start));
        frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(0,false,false);return ()=>show(0,false);
  }

  function locus(ctx,hyper){
    const frame=element(ctx.scene,'div','representation-diagram');
    frame.style.containerType='inline-size';
    const g=svg(frame,'svg',{viewBox:'0 0 352 392','aria-hidden':'true'});
    g.style.cssText='user-select:none;-webkit-user-select:none';
    const c=hyper?5:3,scale=hyper?24:29;
    const xy=([x,y])=>[176+scale*x,169-scale*y];
    const branch=(s,y)=>[s*3*Math.sqrt(1+y*y/16),y];
    const oval=a=>[5*Math.cos(a),4*Math.sin(a)];
    const curve=points=>svg(g,'path',{d:'M'+points.map(xy).join(' L'),stroke:ink,'stroke-width':2,fill:'none'});
    if(hyper){
      for(const s of [-1,1])curve(Array.from({length:241},(_,j)=>branch(s,(j-120)/20)));
    }else curve(Array.from({length:361},(_,j)=>oval(j*Math.PI/180)));
    const values=hyper?[-1,1].flatMap(s=>[-4.5,-3,-1.5,0,1.5,3,4.5].map(y=>branch(s,y))):
      Array.from({length:16},(_,j)=>oval(j*Math.PI/8));
    for(const q of values){
      const [cx,cy]=xy(q);
      svg(g,'circle',{cx,cy,r:2.8,fill:ink});
    }
    const lines=[-c,c].map((u,i)=>svg(g,'line',{x1:176+scale*u,y1:169,stroke:i?rust:teal,'stroke-dasharray':i?'7 3':'none','stroke-width':i?3:5}));
    for(const u of [-c,c])svg(g,'circle',{cx:176+scale*u,cy:169,r:5,fill:ink});
    const point=svg(g,'g',{}),hit=svg(point,'circle',{r:34,fill:'transparent'});
    const radius='max(12px, calc(24px * (352px / 100cqw)))';
    if(CSS.supports('r',radius))hit.style.r=radius;
    else new ResizeObserver(()=>{
      const scale=g.getScreenCTM()?.a;
      if(scale>0)hit.setAttribute('r',Math.max(12,24/scale));
    }).observe(g);
    svg(point,'circle',{r:9,fill:gold,stroke:ink,'stroke-width':3,'pointer-events':'none'});
    const caption=label(g,176,341),fact=label(g,176,374);
    const round=x=>String(+x.toFixed(2)).replace('-','−');
    function paint(i){
      const [x,y]=values[i],[x2,y2]=xy(values[i]);
      point.setAttribute('transform','translate('+x2+' '+y2+')');
      for(const line of lines)setAttributes(line,{x2,y2});
      const u=round(Math.hypot(x+c,y)),v=round(Math.hypot(x-c,y));
      caption.textContent='PL ≈ '+u+', PR ≈ '+v;
      fact.textContent=hyper?'|PL − PR| = 6':'PL + PR = 10';
      return ['P ≈ ('+round(x)+', '+round(y)+'). '+caption.textContent+'.',fact.textContent];
    }
    const initial=hyper?12:4;
    let index=initial;
    const prev=action(ctx,hyper?'Down':'Clockwise',()=>show((index+values.length-1)%values.length));
    const next=action(ctx,hyper?'Up':'Counterclockwise',()=>show((index+1)%values.length));
    if(hyper)action(ctx,'Other branch',()=>show((index+7)%14));
    function show(i,announce=true){
      interrupt(g);index=i;
      const [w,e]=paint(i);
      prev.disabled=hyper&&i%7===0;
      next.disabled=hyper&&i%7===6;
      ctx.current.textContent=w;ctx.equation.textContent=e;ctx.setResetAvailable(i!==initial);
      if(announce)ctx.status.textContent=w+' '+e;
    }
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(g.getScreenCTM().inverse());
    grip(hit,e=>{
      const p=local(e),[x,y]=xy(values[index]);
      return ev=>{
        const q=local(ev);
        let best=50,choice=-1;
        values.forEach((a,i)=>{
          const [u,v]=xy(a),d=Math.hypot(u-x-q.x+p.x,v-y-q.y+p.y);
          if(d<best){choice=i;best=d}
        });
        return choice;
      };
    },[g],{
      preview(snapshot,e,moved){
        if(!moved)return;
        const i=snapshot(e);
        if(i<0){paint(index);ctx.describePreview('Move closer to a marked position.')}
        else ctx.describePreview(paint(i).join(' '));
      },
      clear(){paint(index);ctx.describePreview('')},
      finish(snapshot,e,moved){
        const i=snapshot(e);
        if(moved&&i>=0)show(i);
        return false;
      }
    });
    show(initial,false);return ()=>show(initial);
  }
  const move='Drag the gold point P to a marked position or use the buttons. The solid segment runs to the left focus L and the dashed segment to the right focus R. ';
  return {
    tangents:{title:'Find both lines through P',instruction:'Follow the compass work from midpoint to contact points. Which circle supplies the right angles?',setup:tangents},
    ellipse:{title:'Keep the string taut',instruction:move+'How do the lengths trade off?',setup:ctx=>locus(ctx,false)},
    hyperbola:{title:'Switch the nearer focus',instruction:move+'Which length is greater on each branch?',setup:ctx=>locus(ctx,true)}
  };
}
