export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',rust='#944714',teal='#08656b';
  function graph(ctx,xmax,ymax,dy) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 348 367','aria-hidden':'true'});
    const point=(x,y)=>[43+272*x/xmax,288-230*y/ymax];
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const title=label(174,25,'');
    for(let i=0;i<=xmax;i++){
      const [x]=point(i,0);
      svg(g,'line',{x1:x,x2:x,y1:58,y2:288,stroke:i?'#bacbd5':ink,'stroke-width':i?1:2});
      label(x,313,i);
    }
    for(let i=0;i<=ymax;i+=dy){
      const y=point(0,i)[1];
      svg(g,'line',{x1:43,x2:315,y1:y,y2:y,stroke:i?'#bacbd5':ink,'stroke-width':i?1:2});
      label(22,y+5,i);
    }
    function buttonFor(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    const mark=()=>svg(g,'circle',{r:6,fill:teal,stroke:ink,'stroke-width':2});
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,label,title,point,buttonFor,mark,report};
  }
  function lookup(ctx) {
    const {g,label,title,point,buttonFor,mark,report}=graph(ctx,5,10,1);
    title.textContent='Minutes after departure';
    label(174,349,'Stop number');
    const test=svg(g,'line',{y1:46,y2:298,stroke:rust,'stroke-width':3,'stroke-dasharray':'5 3'});
    const pairs=[[1,0],[2,4],[3,4],[4,9],[3,7]];
    const dots=pairs.map(mark);
    let stop=3,extra=false;
    const prev=buttonFor('Previous stop',()=>show(stop-1,extra));
    const next=buttonFor('Next stop',()=>show(stop+1,extra));
    const change=buttonFor('',()=>show(stop,!extra));
    function show(n,second,announce=true) {
      stop=n;
      extra=second;
      const x=point(n,0)[0];
      setAttributes(test,{x1:x,x2:x});
      pairs.forEach(([a,b],i)=>{
        const [cx,cy]=point(a,b);
        setAttributes(dots[i],{cx,cy,visibility:i===4&&!extra?'hidden':'visible',
          fill:n===a?'#ffe0bc':teal,r:n===a?9:6});
      });
      prev.disabled=n===1;
      next.disabled=n===4;
      change.textContent=extra?'Remove (3, 7)':'Add (3, 7)';
      const outputs=pairs.filter(([a],j)=>a===n&&(j!==4||extra)).map(p=>p[1]);
      report('Stop '+n+' has '+outputs.length+(outputs.length===1?' output. ':' outputs. ')+
        (extra?'The whole list fails at stop 3 because both 4 and 7 appear there.':'Every allowed stop has exactly one time.'),
        'Stop '+n+' → '+outputs.join(' and ')+' min',n!==3||extra,announce);
    }
    show(3,false,false);
    return ()=>show(3,false);
  }
  function growth(ctx) {
    const {g,label,title,point,buttonFor,mark,report}=graph(ctx,4,16,2);
    label(174,349,'Side length (cm)');
    const rule=svg(g,'path',{fill:'none',stroke:teal,'stroke-width':3});
    const step=svg(g,'polyline',{fill:'none',stroke:rust,'stroke-width':3,'stroke-dasharray':'6 3'});
    const dots=Array.from({length:4},mark);
    let side=1,area=false;
    const prev=buttonFor('Previous interval',()=>show(side-1,area));
    const next=buttonFor('Next interval',()=>show(side+1,area));
    const change=buttonFor('',()=>show(side,!area));
    function show(n,squared,announce=true) {
      side=n;
      area=squared;
      const y=x=>area?x*x:4*x,unit=area?' cm²':' cm';
      title.textContent=area?'Area (cm²)':'Perimeter (cm)';
      // The quadratic through x = 1..4 has tangent intersection (2.5,4).
      rule.setAttribute('d','M '+point(1,y(1))+(area?' Q '+point(2.5,4)+' ':' L ')+point(4,16));
      step.setAttribute('points',[point(n,y(n)),point(n+1,y(n)),point(n+1,y(n+1))].join(' '));
      dots.forEach((d,j)=>{
        const x=j+1,[cx,cy]=point(x,y(x)),on=x===n||x===n+1;
        setAttributes(d,{cx,cy,r:on?8:5,fill:on?'#ffe0bc':teal});
      });
      prev.disabled=n===1;
      next.disabled=n===3;
      change.textContent=area?'Show perimeter':'Show area';
      report('From '+n+' to '+(n+1)+' cm the side grows by 1 cm. '+(area?
        'Area rises by a different amount on each step.':'Perimeter always rises by 4 cm.'),
        y(n+1)+' − '+y(n)+' = '+(y(n+1)-y(n))+unit,n!==1||area,announce);
    }
    show(1,false,false);
    return ()=>show(1,false);
  }
  return {
    lookup:{title:'Read one stop at a time',instruction:'Move the vertical line among stops 1 to 4. Add a second time at stop 3 and test again.',setup:lookup},
    growth:{title:'Compare equal steps',instruction:'Keep the same one-centimeter step and change the quantity measured. The vertical units change. Follow the dashed rise.',setup:growth}
  };
}
