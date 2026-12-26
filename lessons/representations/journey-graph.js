export function specifications({element,button,svg,setAttributes}) {
  function read(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 396','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const point=(t,d)=>[56+27*t,247-.4*d];
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    label(176,24,'Distance from home (m)');
    label(176,298,'Time (min)');
    for(let i=0;i<=10;i++){
      const x=point(i,0)[0];
      svg(g,'line',{x1:x,x2:x,y1:47,y2:247,stroke:i?'#bccbd5':ink,'stroke-width':i?1:2});
      label(x,270,i);
      if(i%2===0){
        const y=point(0,50*i)[1];
        svg(g,'line',{x1:56,x2:326,y1:y,y2:y,stroke:i?'#bccbd5':ink,'stroke-width':i?1:2});
        label(26,y+5,50*i);
      }
    }
    svg(g,'path',{d:'M 56 247 L 164 87 H 218 Q 272 247 326 247',fill:'none',stroke:teal,'stroke-width':3});
    const guides=svg(g,'polyline',{fill:'none',stroke:rust,'stroke-width':2,'stroke-dasharray':'5 3'});
    const mark=svg(g,'circle',{r:7,fill:'#ffe0bc',stroke:ink,'stroke-width':2});
    const time=label(176,327,'');
    svg(g,'line',{x1:56,x2:326,y1:351,y2:351,stroke:ink,'stroke-width':2});
    const walker=svg(g,'circle',{cy:351,r:7,stroke:ink,fill:'#ffe0bc','stroke-width':2});
    label(56,383,'Home');
    label(310,383,'400 m');
    const prev=button(ctx.actions,'step','Back 1 min');
    const next=button(ctx.actions,'step','Ahead 1 min');
    const turn=button(ctx.actions,'step','');
    let minute=0;
    const meters=x=>x<=4?100*x:x<=6?400:25*(10-x)**2;
    function show(t,announce=true) {
      minute=t;
      const d=meters(t),[x,y]=point(t,d);
      setAttributes(mark,{cx:x,cy:y});
      guides.setAttribute('points',[[56,y],[x,y],[x,247]].join(' '));
      walker.setAttribute('cx',56+270*d/400);
      time.textContent='Minute '+t+' · '+d+' m from home';
      prev.disabled=t===0;
      next.disabled=t===10;
      turn.textContent=t===6?'Go to finish':'Start of return';
      const change=d-meters(t-1);
      ctx.current.textContent=time.textContent+'. '+(!t?'The walk begins.':t<=4?'Distance rose by 100 m in the past minute.':t<=6?
        'Distance stayed constant for the past minute.':'Distance fell by '+(-change)+' m in the past minute.');
      ctx.equation.textContent=t?'Change in 1 min = '+String(change).replace('-','−')+' m':'Starting distance = 0 m';
      ctx.setResetAvailable(t!==0);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    prev.addEventListener('click',()=>show(minute-1));
    next.addEventListener('click',()=>show(minute+1));
    turn.addEventListener('click',()=>show(minute===6?10:6));
    show(0,false);
    return ()=>show(0);
  }
  return {read:{title:'Match time to position',instruction:'Move one minute at a time. The upper dot is on the graph. The lower dot shows the position on the path. Compare the distances covered each minute.',setup:read}};
}
