export function specifications({element,button,svg,setAttributes}) {
  function border(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 336','aria-hidden':'true'});
    const ink='#223950';
    const label=(y,s)=>{
      const t=svg(g,'text',{x:176,y});
      t.textContent=s;
      return t;
    };
    label(22,'Outer side 8 cm');
    const strip=fill=>svg(g,'rect',{x:56,fill,stroke:ink,'stroke-width':2});
    const side=strip('#ffe0bc'),bottom=strip('#d3ede9'),hole=strip('white');
    const labels=[label(0,''),label(0,''),label(0,'')];
    const width=label(317,'');
    const choices=[4,2,6].map(b=>{
      const control=button(ctx.actions,'step',b+' cm');
      control.addEventListener('click',()=>show(b));
      return {control,b};
    });
    function show(b,announce=true) {
      const h=30*b,w=240-h;
      setAttributes(side,{y:43,width:w,height:h});
      setAttributes(bottom,{y:43+h,width:240,height:w});
      setAttributes(hole,{x:56+w,y:43,width:h,height:h});
      [[56+w/2,43+h/2,8-b,b],[56+w+h/2,43+h/2,b,b],[176,43+h+w/2,8,8-b]].forEach(([x,y,a,c],i)=>{
        setAttributes(labels[i],{x,y:y+5});
        labels[i].textContent=a+' × '+c;
      });
      width.textContent='Strip width '+(8-b)+' cm';
      choices.forEach(r=>r.control.setAttribute('aria-pressed',String(r.b===b)));
      const words='The opening has side '+b+' cm. The strips share width '+(8-b)+' cm.';
      const math='8² − '+b+'² = '+(8-b)+' × '+(8+b)+' = '+(64-b*b)+' cm²';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(b!==4);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(4,false);
    return ()=>show(4);
  }
  return {border:{title:'Change the opening',instruction:'Choose the side of the white square. Compare the widths of the two remaining strips.',setup:border}};
}
