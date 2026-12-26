export function specifications({element,button,svg,setAttributes}) {
  function weight(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 329','aria-hidden':'true'});
    const ink='#223950',teal='#08656b';
    const x=m=>47+90*m,y=p=>258-22*p;
    const label=(x,y,s)=>svg(g,'text',{x,y}).textContent=s;
    label(176,21,'Price ($)');
    for(let i=0;i<=3;i++){
      svg(g,'line',{x1:x(i),x2:x(i),y1:38,y2:258,stroke:i?'#bbcbd5':ink});
      label(x(i),284,i);
    }
    for(let p=0;p<=10;p++){
      svg(g,'line',{x1:47,x2:317,y1:y(p),y2:y(p),stroke:p?'#bbcbd5':ink});
      if(p%2===0||p===7||p===9)label(24,y(p)+5,p);
    }
    label(176,316,'Mass (kg)');
    const guide=svg(g,'line',{y1:38,y2:258,stroke:'#944714','stroke-dasharray':'4 3','stroke-width':2});
    [4,7,9].forEach((p,i)=>{
      svg(g,'line',{x1:x(i),x2:x(i+1),y1:y(p),y2:y(p),stroke:teal,'stroke-width':3});
      [0,1].forEach(j=>svg(g,'circle',{cx:x(i+j),cy:y(p),r:6,fill:j?teal:'white',stroke:ink,'stroke-width':2}));
    });
    const ring=svg(g,'circle',{r:11,fill:'none',stroke:'#944714','stroke-width':3});
    const masses=[1,.75,1.25,2,2.25,3];
    const controls=masses.map((m,i)=>{
      const b=button(ctx.actions,'step',m+' kg');
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const m=masses[i],price=m<=1?4:m<=2?7:9;
      setAttributes(guide,{x1:x(m),x2:x(m)});
      setAttributes(ring,{cx:x(m),cy:y(price)});
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words=Number.isInteger(m)?'Use the filled right endpoint.':'The mass lies inside a price interval.';
      const math='P('+m+') = $'+price;
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {weight:{title:'Test a mass',instruction:'Follow the vertical guide to the circled price. Which endpoint includes the cutoff?',setup:weight}};
}
