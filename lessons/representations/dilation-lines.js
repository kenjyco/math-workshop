export function specifications({element,button,svg,setAttributes}) {
  function scale(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 419','aria-hidden':'true'});
    const ink='#223950',x=u=>184+34*u,y=v=>187-34*v;
    function label(x,y,s) {
      const el=svg(g,'text',{x,y});el.textContent=String(s).replace('-','−');return el;
    }
    label(184,24,'y');
    for(let i=-4;i<=4;i++){
      const pen={stroke:i?'#c5d4dc':ink,'stroke-width':i?1:2};
      svg(g,'line',{x1:x(i),x2:x(i),y1:y(4),y2:y(-4),...pen});
      svg(g,'line',{y1:y(i),y2:y(i),x1:x(-4),x2:x(4),...pen});
      label(x(i),348,i);label(21,y(i)+5,i);
    }
    label(339,192,'x');
    svg(g,'line',{x1:x(-4),x2:x(4),y1:y(-4),y2:y(4),stroke:ink,'stroke-width':2,'stroke-dasharray':'7 4'});
    function bar(stroke,w,dash='none'){
      return svg(g,'line',{stroke,'stroke-width':w,'stroke-dasharray':dash});
    }
    function place(el,a,b,v){setAttributes(el,{x1:x(a),x2:x(b),y1:y(v),y2:y(v)})}
    place(bar('#944714',2,'4 3'),-4,4,2);
    place(bar('#944714',8),-1,2,2);
    const ray=bar(ink,1.6,'2 3'),line=bar('#08656b',2),segment=bar('#08656b',5);
    const endpoints=[0,1].map(()=>svg(g,'circle',{r:5,stroke:ink,'stroke-width':2,fill:'#ffe0bc'}));
    const center=svg(g,'rect',{width:12,height:12,fill:ink,stroke:'white'});
    const caption=label(176,391,'');
    const factors=[.5,1,1.5,2];
    let c=0,index=1,value=1,frame;
    const controls=['Center (0, 0)','Center (1, 1)','× ½','× 1','× 1½','× 2'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<2?i:c,i<2?index:i-2,true,i>=2));
      return b;
    });
    function show(origin,j,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      c=origin;index=j;
      const k=factors[j],from=value,begin=performance.now();
      setAttributes(center,{x:x(c)-6,y:y(c)-6});
      controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===c||i===j+2)));
      const coords=f=>[c+f*(-1-c),c+f*(2-c)];
      function draw(f,moving) {
        value=f;
        const [a,v]=coords(f);
        const [end,h]=coords(Math.max(f,1));
        setAttributes(ray,{x1:x(c),y1:y(c),x2:x(end),y2:y(h)});
        place(line,-4,4,v);place(segment,a,v,v);
        endpoints.forEach((p,i)=>setAttributes(p,{cx:x(i?v:a),cy:y(v)}));
        caption.textContent=moving?'Scaling about ('+c+', '+c+')':'k = '+k+', length = '+3*k;
      }
      function report(words,math,changed) {
        ctx.current.textContent=words;
        ctx.equation.textContent=math.replaceAll('-','−');
        if(announce)ctx.status.textContent=words+' '+ctx.equation.textContent;
        ctx.setResetAvailable(changed);
      }
      function settle(){
        draw(k,false);
        const [a,v]=coords(k);
        report('Center ('+c+', '+c+'). The diagonal stays put. '+(k===1?'Both lines unchanged.':'Parallel image at y = '+v+'.'),
          'A′('+a+', '+v+'), B′('+v+', '+v+'). Length '+3*k,!!c||j!==1);
      }
      if(!animate||from===k||matchMedia('(prefers-reduced-motion: reduce)').matches){settle();return}
      report('Scaling from the square center.','Target factor '+k,true);
      function advance(now){
        const t=Math.max(0,(now-begin)/860);
        if(t>=1){settle();return}
        draw(from+(k-from)*t,true);frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(0,1,false);
    return ()=>show(0,1);
  }
  return {scale:{title:'Change a dilation',instruction:'The square marks the center. Pick a factor. Watch the endpoints move on their lines and compare with the original thick segment at y = 2.',setup:scale}};
}
