export function specifications({element,button,svg}) {
  function zeros(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 422','aria-hidden':'true'});
    const ink='#223950',x=t=>213+54*t,y=v=>190-9*v;
    const label=(x,y,s)=>svg(g,'text',{x,y}).textContent=String(s).replace('-','−');
    label(176,23,'Output');
    label(176,386,'Input t');
    for(let i=-3;i<=2;i++){
      svg(g,'line',{x1:x(i),x2:x(i),y1:46,y2:334,stroke:i?'#c6d6dc':ink});
      label(x(i),358,i);
    }
    for(let i=-16;i<=16;i+=4){
      svg(g,'line',{x1:51,x2:321,y1:y(i),y2:y(i),stroke:i?'#c6d6dc':ink,'stroke-width':i?1:2});
      label(26,y(i)+5,i);
    }
    const curve=svg(g,'path',{fill:'none',stroke:'#08656b','stroke-width':3});
    for(const u of [-2,1])svg(g,'circle',{cx:x(u),cy:y(0),r:5,stroke:ink,fill:'#ffe0bc'});
    const caption=svg(g,'text',{x:176,y:414});
    let power=2,sign=1;
    const controls=['One copy','Two copies','Positive lead','Negative lead'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<2?i+1:power,i<2?sign:i===2?1:-1));
      return b;
    });
    function show(p,s,announce=true) {
      power=p;sign=s;
      // Exact Bézier controls on −3 ≤ t ≤ 2 for (t + 2)(t − 1)^p.
      const v=n=>y(n*s);
      curve.setAttribute('d',p===2?'M51 '+v(-16)+' C141 '+v(24)+' 231 '+v(-11)+' 321 '+v(4):
        'M51 '+v(4)+' Q186 '+v(-8.5)+' 321 '+v(4));
      const math=(s<0?'−':'')+'(t + 2)(t − 1)'+(p===2?'²':'');
      caption.textContent=math;
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===p-1||j===(s>0?2:3))));
      const words='Cross at −2. '+(p===2?'Touch':'Cross')+' at 1. Far left '+(p===2?s>0?'down':'up':s>0?'up':'down')+', far right '+(s>0?'up.':'down.');
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(p!==2||s!==1);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(2,1,false);
    return ()=>show(2,1);
  }
  return {zeros:{title:'Change a multiplicity',instruction:'Choose the number of copies of (t − 1) and the leading sign. Compare the signs on both sides of each zero.',setup:zeros}};
}
