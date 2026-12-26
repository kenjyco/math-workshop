export function specifications({element,button,svg,setAttributes}) {
  function powers(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 235','aria-hidden':'true'});
    const ink='#223950';
    const selected=svg(g,'rect',{y:40,width:66,height:87,stroke:ink,'stroke-width':3,fill:'#d3ede9'});
    const values=['1','i','−1','−i'];
    const text=(x,y,t)=>{
      const e=svg(g,'text',{x,y});
      e.textContent=t;
      return e;
    };
    text(176,24,'Factors left after groups of four');
    values.forEach((value,j)=>{
      text(56+j*80,73,j);
      text(56+j*80,108,value);
    });
    const division=text(176,167,''),reduction=text(176,207,'');
    let power=5;
    const controls=[['One fewer',-1],['One more',1],['Four more',4]].map(([s,n])=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(power+n));
      return {b,n};
    });
    function show(p,announce=true) {
      power=p;
      const q=Math.floor(p/4),r=p%4;
      setAttributes(selected,{x:23+r*80});
      division.textContent=p+' = 4 × '+q+' + '+r;
      reduction.textContent='(i⁴)^'+q+' × i^'+r+' = '+values[r];
      controls.forEach(({b,n})=>b.disabled=p+n<0||p+n>24);
      const words='Groups of four · '+q+'. Factors left · '+r+'.';
      const math='i^'+p+' = '+values[r];
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(p!==5);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(5,false);
    return ()=>show(5);
  }
  return {powers:{title:'Reduce a power of i',instruction:'Change the exponent from 0 to 24. Compare adding one factor with adding a group of four.',setup:powers}};
}
