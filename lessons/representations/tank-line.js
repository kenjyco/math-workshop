export function specifications({element,button,svg,setAttributes}) {
  function model(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 346 355','aria-hidden':'true'});
    const ink='#223950',teal='#08656b';
    const point=(x,y)=>[45+28*x,282-12*y];
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    label(173,24,'Water left (L)');
    label(173,338,'Time (min)');
    for(let i=0;i<=10;i++){
      const style={stroke:i?'#b6cad8':ink,'stroke-width':i?1:2};
      const [x,y]=point(i,2*i);
      svg(g,'line',{x1:x,x2:x,y1:42,y2:282,...style});
      svg(g,'line',{x1:45,x2:325,y1:y,y2:y,...style});
      label(x,307,i);
      label(23,y+5,2*i);
    }
    const line=svg(g,'line',{stroke:teal,'stroke-width':3});
    const guide=svg(g,'polyline',{stroke:ink,fill:'none','stroke-width':2,'stroke-dasharray':'5 3'});
    const dots=Array.from({length:4},(_,i)=>svg(g,'circle',{fill:i<2?teal:'#ffe0bc',r:6,stroke:ink,'stroke-width':2}));
    let initial=18,loss=2;
    const volume=button(ctx.actions,'step',''),rate=button(ctx.actions,'step','');
    volume.addEventListener('click',()=>show(30-initial,loss));
    rate.addEventListener('click',()=>show(initial,5-loss));
    function show(b,d,announce=true) {
      initial=b;
      loss=d;
      const end=b/d;
      const y=x=>b-d*x;
      const t=end>=5?5:3;
      const [[x1,y1],[x2,y2]]= [point(0,b),point(end,0)];
      setAttributes(line,{x1,y1,x2,y2});
      guide.setAttribute('points',[point(2,y(2)),point(t,y(2)),point(t,y(t))].join(' '));
      [0,end,2,t].forEach((n,i)=>{
        const [cx,cy]=point(n,y(n));
        setAttributes(dots[i],{cx,cy});
      });
      volume.textContent='Start at '+(30-b)+' L';
      rate.textContent='Drain '+(5-d)+' L/min';
      ctx.current.textContent='Start with '+b+' liters. At '+d+' liters lost per minute, the tank empties after '+end+' minutes. Marked readings are (2, '+y(2)+') and ('+t+', '+y(t)+').';
      ctx.equation.textContent='y = '+b+' − '+d+'x for 0 ≤ x ≤ '+end;
      ctx.setResetAvailable(b!==18||d!==2);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(18,2,false);
    return ()=>show(18,2);
  }
  return {model:{title:'Change the tank model',instruction:'Vary the starting level or the steady outflow. Compare both intercepts and the change between the light dots. Stop when the tank is empty.',setup:model}};
}
