export function specifications({element,button,svg,setAttributes}) {
  function triangle(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 343','aria-hidden':'true'});
    const ink='#223950';
    const face=svg(g,'polygon',{fill:'#d3ede9',stroke:ink,'stroke-width':2});
    svg(g,'path',{d:'M51 259 h12 v12',stroke:ink,fill:'none','stroke-width':2});
    const labels=Array.from({length:4},()=>svg(g,'text',{}));
    const pairs=[[3,2],[2,1],[4,1],[4,3]];
    const controls=pairs.map(([m,n],i)=>{
      const b=button(ctx.actions,'step','('+m+', '+n+')');
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const [m,n]=pairs[i],a=m*m-n*n,b=2*m*n,c=m*m+n*n;
      const x=51+11*b,y=271-11*a;
      face.setAttribute('points','51,271 51,'+y+' '+x+',271');
      [[26,276-5.5*a,a],[51+5.5*b,297,b],[75+5.5*b,253-5.5*a,c],[176,330,'Same scale for every pair']].forEach(([x,y,s],j)=>{
        setAttributes(labels[j],{x,y});
        labels[j].textContent=s;
      });
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words='m = '+m+', n = '+n+'. The legs are '+a+' and '+b+'.';
      const math=a+'² + '+b+'² = '+(a*a)+' + '+(b*b)+' = '+c+'²';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {triangle:{title:'Choose two integers',instruction:'Each pair gives m and n in that order. Compare the two legs and the hypotenuse on a fixed scale.',setup:triangle}};
}
