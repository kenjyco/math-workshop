export function specifications({element,button,svg,setAttributes}) {
  function constraints(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 359','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const label=(x,y,s)=>svg(g,'text',{x,y}).textContent=s;
    const x=u=>56+40*u,y=v=>261-40*v;
    label(176,23,'Above a base of length 6');
    label(56,289,'A');label(296,289,'B');
    svg(g,'line',{x1:56,x2:296,y1:261,y2:261,stroke:ink,'stroke-width':3});
    const curves=[0,1].map(()=>svg(g,'path',{fill:'none','stroke-width':3}));
    const point=svg(g,'circle',{r:6,fill:'#ffe0bc',stroke:ink,'stroke-width':2});
    const name=svg(g,'text',{});name.textContent='C';
    const caption=svg(g,'text',{x:176,y:333});
    const names=['ASA','SAS','SSS','C at (2,3)','C at (3,4)'];
    let mode=0,apex=0;
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<3?i:mode,i<3?apex:i-3));
      return b;
    });
    function show(i,k,announce=true) {
      mode=i;apex=k;
      const u=k+2,v=k+3;
      setAttributes(point,{cx:x(u),cy:y(v)});
      setAttributes(name,{x:x(u),y:y(v)-20});
      const sides=[];
      curves.forEach((curve,j)=>{
        const a=i===1?0:j*6,r=Math.hypot(u-a,v),angle=Math.atan2(v,u-a);
        const at=t=>[x(a+r*Math.cos(t)),y(r*Math.sin(t))].join(' ');
        // In SAS the included angle is at A, so its circle must also be centered at A.
        const circle=i===2||i===1&&j===0;
        const d=circle?'M'+at(angle-.39)+' A'+40*r+' '+40*r+' 0 0 0 '+at(angle+.39):
          'M'+x(a)+' '+y(0)+' L'+x(a+1.29*(u-a))+' '+y(1.29*v);
        setAttributes(curve,{d,stroke:circle?rust:teal,'stroke-dasharray':circle?'7 3':'none'});
        sides.push((circle?'arc from ':'ray from ')+(a?'B':'A'));
      });
      caption.textContent=sides.join(' + ');
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i||j===3+k)));
      const words=names[i]+'. '+sides.join(' and ')+'.';
      const math='C = ('+u+', '+v+'). AC = '+(k?'5':'√13')+', BC = 5.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(!!(i||k));
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,0,false);
    return ()=>show(0,0);
  }
  return {constraints:{title:'What pins down C?',instruction:'Switch the measurements for the same corner. A solid ray fixes a direction. A dashed arc fixes a distance. Then change the corner and compare again.',setup:constraints}};
}
