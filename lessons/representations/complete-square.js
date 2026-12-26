export function specifications({element,button,svg,setAttributes}) {
  function corner(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 386','aria-hidden':'true'});
    const ink='#223950';
    const rect=fill=>svg(g,'rect',{fill,stroke:ink,'stroke-width':2});
    const label=(x,y,s)=>{
      const e=svg(g,'text',{x,y});
      e.textContent=s;
      return e;
    };
    label(176,22,'A positive x, shown as 5');
    const main=rect('#d3ede9'),side=rect('#ffe0bc'),base=rect('#ffe0bc'),corner=rect('white');
    setAttributes(main,{x:37,y:42,width:150,height:150});
    label(112,122,'x²');
    const a=label(0,122,''),b=label(112,0,''),c=label(0,0,''),rule=label(176,358,'');
    const controls=[6,4,8,5].map(p=>{
      const buttonEl=button(ctx.actions,'step','p = '+p);
      buttonEl.addEventListener('click',()=>show(p));
      return {buttonEl,p};
    });
    function show(p,announce=true) {
      const width=15*p,h=p/2;
      setAttributes(side,{x:187,y:42,width,height:150});
      setAttributes(base,{x:37,y:192,width:150,height:width});
      setAttributes(corner,{x:187,y:192,width,height:width,'stroke-dasharray':'5 3'});
      a.setAttribute('x',187+width/2);
      b.setAttribute('y',197+width/2);
      setAttributes(c,{x:187+width/2,y:197+width/2});
      a.textContent=b.textContent=h+'x';
      c.textContent=h*h;
      rule.textContent='x² + '+p+'x + '+h*h+' = (x + '+h+')²';
      controls.forEach(v=>v.buttonEl.setAttribute('aria-pressed',String(v.p===p)));
      const words='The two strips each have width '+h+'. Add the dashed corner to complete the square.';
      const math='(p/2)² = '+h+'² = '+h*h;
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(p!==6);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(6,false);
    return ()=>show(6);
  }
  return {corner:{title:'Find the missing corner',instruction:'Choose p in x² + px. Divide the linear term equally between the two strips.',setup:corner}};
}
