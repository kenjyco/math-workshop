export function specifications({element,button,svg,setAttributes}) {
  function times(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 392','aria-hidden':'true'});
    const ink='#223950',x=t=>47+46*t,y=v=>284-5.8*v;
    const label=(x,y,s)=>svg(g,'text',{x,y}).textContent=s;
    label(176,23,'Size (MB)');
    for(let i=0;i<=6;i++){
      svg(g,'line',{x1:x(i),x2:x(i),y1:52,y2:284,stroke:i?'#c5d4dc':ink});
      label(x(i),308,i);
    }
    for(let i=0;i<=40;i+=10){
      svg(g,'line',{x1:47,x2:323,y1:y(i),y2:y(i),stroke:i?'#c5d4dc':ink});
      label(23,y(i)+5,i);
    }
    label(176,336,'Minutes');
    const curve=svg(g,'path',{stroke:'#08656b',fill:'none','stroke-width':3});
    svg(g,'line',{x1:47,x2:323,y1:y(30),y2:y(30),stroke:'#944714','stroke-dasharray':'6 4','stroke-width':3});
    const guide=svg(g,'line',{y1:y(30),y2:y(0),stroke:ink,'stroke-dasharray':'5 3','stroke-width':2});
    const dot=svg(g,'circle',{cy:y(30),r:6,fill:'#ffe0bc',stroke:ink,'stroke-width':2});
    const caption=svg(g,'text',{x:176,y:371});
    const rules=['5 × 2^(t/2)','5 × 10^(t/4)','5 × e^(0.3t)'];
    const controls=rules.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const k=[Math.LN2/2,Math.LN10/4,0.3][i],end=Math.min(6,Math.log(8)/k);
      curve.setAttribute('d',Array.from({length:181},(_,j)=>{
        const u=end*j/180;
        return (j?'L':'M')+x(u)+' '+y(5*Math.exp(k*u));
      }).join(' '));
      const t=Math.log(6)/k;
      setAttributes(guide,{x1:x(t),x2:x(t)});
      setAttributes(dot,{cx:x(t)});
      caption.textContent=rules[i]+' = 30';
      controls.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
      const words=rules[i]+' MB. First whole-minute flag at '+Math.ceil(t)+' min.';
      const math='t ≈ '+t.toFixed(4)+' min';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {times:{title:'Switch growth models',instruction:'Read the time below the 30 MB crossing. Follow the next whole minute on the same scale. Curves stop at the edge of the window.',setup:times}};
}
