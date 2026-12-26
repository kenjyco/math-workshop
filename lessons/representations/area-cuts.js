export function specifications({element,button,svg,setAttributes,grip,interrupt}) {
  const ink='#223950', teal='#08656b', rust='#944714', pale='#d3ede9', sand='#ffe0bc';
  function drawing(ctx,h) {
    const holder=element(ctx.scene,'div','representation-diagram');
    return svg(holder,'svg',{viewBox:'0 0 340 '+h,'aria-hidden':'true'});
  }
  function label(g,x,y,s) {
    const n=svg(g,'text',{x,y});
    n.textContent=s;
    return n;
  }
  const polygon=(g,fill)=>svg(g,'polygon',{fill,stroke:ink,'stroke-width':2});
  const dash=(g,x1,y1,x2,y2)=>svg(g,'line',{x1,y1,x2,y2,stroke:rust,'stroke-width':2,'stroke-dasharray':'5 4'});
  function action(ctx,title,fn) {
    const b=button(ctx.actions,'step',title);
    b.addEventListener('click',fn);
    return b;
  }
  function report(ctx,words,equation,changed,announce) {
    ctx.current.textContent=words;
    ctx.equation.textContent=equation;
    ctx.setResetAvailable(changed);
    if (announce) ctx.status.textContent=words+' '+equation;
  }
  function pennant(ctx) {
    const art=drawing(ctx,310);
    art.removeAttribute('aria-hidden');
    setAttributes(art,{role:'group','aria-label':'Triangle in a six by four centimeter rectangle'});
    art.style.cssText='user-select:none;-webkit-user-select:none';
    const g=svg(art,'g',{'aria-hidden':'true'});
    svg(g,'rect',{x:44,y:54,width:252,height:168,fill:'white',stroke:ink});
    for (let i=0;i<=6;i++) {
      const x=44+42*i;
      svg(g,'line',{x1:x,y1:222,x2:x,y2:231,stroke:ink});
      label(g,x,250,i);
    }
    label(g,170,277,'Base position (cm)');
    label(g,170,23,'Height = 4 cm');
    const left=polygon(g,pale), right=polygon(g,sand);
    const height=dash(g,0,54,0,222);
    const angle=svg(g,'path',{fill:'none',stroke:rust,'stroke-width':2});
    const sum=label(g,170,303,'');
    const handle=svg(art,'g',{role:'slider',tabindex:0,'aria-label':'Horizontal position of the top corner in centimeters',
      'aria-valuemin':0,'aria-valuemax':6});
    const hit=svg(handle,'circle',{cx:0,cy:54,r:32,fill:'transparent'});
    svg(handle,'circle',{cx:0,cy:54,r:9,fill:teal,stroke:'white','stroke-width':2});
    art.parentElement.style.containerType='inline-size';
    const radius='max(12px, calc(24px * (340px / 100cqw)))';
    if (CSS.supports('r',radius)) hit.style.r=radius;
    else new ResizeObserver(()=>{
      const scale=art.getScreenCTM()?.a;
      if (scale>0) hit.setAttribute('r',Math.max(12,24/scale));
    }).observe(art);
    let pos=2;
    const less=action(ctx,'Left 1 cm',()=>commit(pos-1));
    const more=action(ctx,'Right 1 cm',()=>commit(pos+1));
    function paint(n) {
      const x=44+42*n;
      handle.setAttribute('transform','translate('+x+' 0)');
      left.setAttribute('points','44,222 '+x+',54 '+x+',222');
      right.setAttribute('points',x+',222 '+x+',54 296,222');
      setAttributes(height,{x1:x,x2:x});
      angle.setAttribute('d','M '+x+' 209 h '+(n===6?-13:13)+' v 13');
      sum.textContent='Areas (cm²)   '+(2*n)+' + '+(12-2*n)+' = 12';
    }
    function commit(n,announce=true) {
      interrupt(ctx.scene);
      pos=n;
      paint(n);
      handle.setAttribute('aria-valuenow',n);
      less.disabled=n===0;
      more.disabled=n===6;
      report(ctx,n===0||n===6?'The height is now a side of one right triangle. The other part has zero width.':
        'The two base lengths are '+n+' cm and '+(6-n)+' cm. Both heights stay at 4 cm.',
        '½ × '+n+' × 4 + ½ × '+(6-n)+' × 4 = 12 cm²',n!==2,announce);
    }
    const snap=x=>Math.max(0,Math.min(6,Math.round((x-44)/42)));
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(art.getScreenCTM().inverse());
    grip(handle,e=>local(e).x-44-pos*42,[art],{
      preview(offset,e,moved) {
        if (!moved) return;
        const n=snap(local(e).x-offset);
        paint(n);
        ctx.describePreview('Base split at '+n+' cm. Release to set the corner.');
      },
      clear(){paint(pos);ctx.describePreview('');},
      finish(offset,e,moved){commit(snap(local(e).x-(moved?offset:0)));}
    });
    handle.addEventListener('keydown',e=>{
      const choices={ArrowUp:pos+1,ArrowRight:pos+1,ArrowDown:pos-1,ArrowLeft:pos-1,Home:0,End:6};
      if (!Object.hasOwn(choices,e.key)) return;
      e.preventDefault();
      commit(Math.max(0,Math.min(6,choices[e.key])));
    });
    art.addEventListener('click',e=>{
      if (handle.contains(e.target)) return;
      const p=local(e);
      if (Math.abs(p.y-54)<25) commit(snap(p.x));
    });
    commit(2,false);
    return ()=>commit(2);
  }
  function slide(ctx) {
    const art=drawing(ctx,209), fixed=polygon(art,pale), moving=polygon(art,sand);
    label(art,170,25,'Height = 3 cm');
    const cut=dash(art,0,52,0,133);
    const base=svg(art,'path',{stroke:ink,'stroke-width':2,fill:'none'});
    const width=label(art,0,182,'8 cm');
    let lean=2, moved=false;
    const change=action(ctx,'',()=>show(lean,!moved,true,true));
    const choices=[1,2,3].map(n=>action(ctx,'Lean '+n+' cm',()=>show(n,moved)));
    function show(n,done,announce=true,animate=false) {
      lean=n;
      moved=done;
      const a=20+27*n, b=20+27*8;
      fixed.setAttribute('points',a+',52 '+(a+216)+',52 '+b+',133 '+a+',133');
      moving.setAttribute('points','20,133 '+a+',52 '+a+',133');
      setAttributes(cut,{x1:a,x2:a});
      const start=done?a:20;
      base.setAttribute('d','M '+start+' 145 v 8 h 216 v -8');
      width.setAttribute('x',start+108);
      const from=getComputedStyle(moving).transform;
      for (const motion of moving.getAnimations()) motion.cancel();
      moving.style.transform='translateX('+(done?216:0)+'px)';
      if (animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        moving.animate([{transform:from},{transform:moving.style.transform}],{duration:750,easing:'ease-in-out'});
      }
      change.textContent=done?'Slide back':'Slide the end 8 cm';
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===n)));
      report(ctx,done?'The vertical cut edges are the two ends of a rectangle. Both pieces have kept their area.':
        'The upper edge starts '+n+' cm farther right. The dashed cut is perpendicular to the base.',
        'Area = 8 × 3 = 24 cm²',done||n!==2,announce);
    }
    show(2,false,false);
    return ()=>show(2,false);
  }
  return {
    pennant:{title:'Slide the top corner',instruction:'Drag the point, tap the top edge or step by a centimeter. Compare the two areas as the base splits.',setup:pennant},
    slide:{title:'Complete the rectangle',instruction:'Slide the triangular piece across. Change the lean and check the width of the rectangle again.',setup:slide}
  };
}
