// Horizontal positions encode exponents. Equal spacing means equal ratios of values.
export function specifications({element,button,svg,setAttributes}) {
  function steps(ctx) {
    const paper=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 226','aria-hidden':'true'});
    const ink='#223950',teal='#08656b';
    function label(x,y,value) {
      const text=svg(paper,'text',{x,y});
      text.textContent=value;
      return text;
    }
    label(176,23,'Value of the power');
    label(176,181,'Exponent on 64');
    svg(paper,'line',{x1:26,y1:100,x2:326,y2:100,stroke:ink,'stroke-width':2});
    const marks=Array.from({length:7},(_,i)=>({
      dot:svg(paper,'circle',{cy:100,r:5,fill:teal}),
      power:label(0,58,''),exponent:label(0,137,''),
      factor:i<6?label(0,88,''):null
    }));
    const product=label(176,215,'');
    const choices=[2,3,6].map(n=>{
      const b=button(ctx.actions,'step',n+' steps');
      b.addEventListener('click',()=>show(n));
      return {b,n};
    });
    function show(n,announce=true) {
      const factor=2**(6/n);
      marks.forEach(({dot,power,exponent,factor:ratio},i)=>{
        const x=26+i*300/n,visibility=i<=n?'visible':'hidden';
        setAttributes(dot,{cx:x,visibility});
        setAttributes(power,{x,visibility});
        setAttributes(exponent,{x,visibility});
        power.textContent=i<=n?factor**i:'';
        exponent.textContent=i===0?'0':i===n?'1':i<n?i+'/'+n:'';
        if(ratio){
          setAttributes(ratio,{x:x+150/n,visibility:i<n?'visible':'hidden'});
          ratio.textContent=i<n?'×'+factor:'';
        }
      });
      product.textContent=Array(n).fill(factor).join(' × ')+' = 64';
      choices.forEach(c=>c.b.setAttribute('aria-pressed',String(n===c.n)));
      const words='Each step adds 1/'+n+' to the exponent and multiplies the value by '+factor+'.';
      const math='64^(1/'+n+') = '+factor+'. After two steps, '+factor+'² = '+factor**2+'.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(n!==3);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(3,false);
    return ()=>show(3);
  }
  return {steps:{title:'Split the day',instruction:'Change the number of equal steps. Watch the multiplier and the values above the strip.',setup:steps}};
}
