export function specifications({element,button,svg}) {
  function turn(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 330 343','aria-hidden':'true'});
    const ink='#223950', rust='#944714',teal='#08656b';
    const point=(r,a)=>[165+r*Math.cos(a*Math.PI/180),157-r*Math.sin(a*Math.PI/180)];
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const path=(stroke,width=2)=>svg(g,'path',{fill:'none',stroke,'stroke-width':width});
    path(ink).setAttribute('d','M 32 157 H 298 M 165 157 V 28 M 145 157 V 137 H 165');
    label(314,163,'A');label(17,163,'C');label(165,20,'E');label(181,178,'O');
    const slant=path(ink,3), b=label(0,0,'B'),d=label(0,0,'D');
    const arcs=[path(rust,4),path(rust,4),path(teal,3),path(ink,2)];
    arcs[2].setAttribute('stroke-dasharray','4 2');
    const result=label(165,328,'');
    const choices=[60,30,45,75].map(a=>{
      const btn=button(ctx.actions,'step',a+'°');
      btn.addEventListener('click',()=>show(a));
      return btn;
    });
    function show(a,announce=true) {
      slant.setAttribute('d','M '+point(126,a)+' L '+point(126,a+180));
      for (const [t,n] of [[b,a],[d,a+180]]) {
        const [x,y]=point(141,n);
        t.setAttribute('x',x);
        t.setAttribute('y',y+5);
      }
      [[46,0,a],[46,180,a+180],[79,a,90],[50,a+180,360]].forEach(([r,l,h],i)=>{
        arcs[i].setAttribute('d','M '+point(r,l)+' A '+r+' '+r+' 0 0 0 '+point(r,h));
      });
      choices.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.textContent===a+'°')));
      result.textContent='AOB = COD = '+a+'°';
      ctx.current.textContent='The opposite angles AOB and COD match. The dashed angle BOE is '+(90-a)+'°. Angle DOA is '+(180-a)+'°.';
      ctx.equation.textContent=a+'° + '+(90-a)+'° = 90°. '+a+'° + '+(180-a)+'° = 180°.';
      ctx.setResetAvailable(a!==60);
      if (announce) ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(60,false);
    return ()=>show(60);
  }
  return {turn:{title:'Change the crossing angle',instruction:'Select angle AOB. Follow its opposite angle COD, the rest of the right angle and the rest of a straight turn.',setup:turn}};
}
