export function specifications({element,button,svg,grip,setAttributes,interrupt}) {
  function sites(ctx) {
    const frame=element(ctx.scene,'div','representation-diagram');
    frame.style.containerType='inline-size';
    const g=svg(frame,'svg',{viewBox:'0 0 352 350','aria-hidden':'true'});
    g.style.cssText='user-select:none;-webkit-user-select:none';
    const ink='#223950',x=u=>176+34*u,y=v=>166-34*v;
    function label(x,y,s){
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    label(176,23,'Each square is 1 km wide');
    for(let j=-4;j<=4;j++){
      svg(g,'line',{x1:x(j),x2:x(j),y1:47,y2:285,stroke:j?'#c5d4dc':ink,'stroke-width':j?1:2,'stroke-dasharray':j?'none':'5 3'});
      if(Math.abs(j)<4)svg(g,'line',{x1:x(-4),x2:x(4),y1:y(j),y2:y(j),stroke:j?'#c5d4dc':ink});
    }
    label(18,171,'A');label(334,171,'B');
    const sides=[-4,4].map((u,i)=>svg(g,'line',{x1:x(u),y1:166,stroke:i?'#944714':'#08656b','stroke-width':4,'stroke-dasharray':i?'8 3':'none'}));
    for(const u of [-4,4])svg(g,'circle',{cx:x(u),cy:166,r:5,fill:ink});
    const point=svg(g,'g',{});
    const hit=svg(point,'circle',{r:34,fill:'transparent'});
    svg(point,'circle',{r:10,'pointer-events':'none',fill:'#ffe0bc',stroke:ink,'stroke-width':3});
    const radius='max(12px, calc(24px * (352px / 100cqw)))';
    if(CSS.supports('r',radius))hit.style.r=radius;
    else new ResizeObserver(()=>{
      const scale=g.getScreenCTM()?.a;
      if(scale>0)hit.setAttribute('r',Math.max(12,24/scale));
    }).observe(g);
    const caption=label(176,321,'');
    const sign=v=>String(v).replace('-','−');
    function paint(u,v) {
      const h=x(u),k=y(v);
      for(const line of sides)setAttributes(line,{x2:h,y2:k});
      point.setAttribute('transform','translate('+h+' '+k+')');
      const a=(u+4)**2+v*v,b=(u-4)**2+v*v;
      caption.textContent='PA² = '+a+' km², PB² = '+b+' km²';
      const words='P at ('+sign(u)+', '+sign(v)+') km. '+(u===0?'On the bisector.':u<0?'Closer to A.':'Closer to B.');
      const length=n=>Number.isInteger(Math.sqrt(n))?Math.sqrt(n):'√'+n;
      return [words,'PA = '+length(a)+' km, PB = '+length(b)+' km'];
    }
    let a=0,b=3;
    const moves=[[-1,0],[1,0],[0,-1],[0,1]];
    const controls=['West','East','South','North'].map((s,j)=>{
      const c=button(ctx.actions,'step',s+' 1 km');
      c.addEventListener('click',()=>show(a+moves[j][0],b+moves[j][1]));
      return c;
    });
    const valid=(u,v)=>Math.max(Math.abs(u),Math.abs(v))<=3;
    function show(u,v,announce=true){
      interrupt(g);
      a=u;b=v;
      const [words,math]=paint(a,b);
      controls.forEach((c,j)=>c.disabled=!valid(a+moves[j][0],b+moves[j][1]));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(a!==0||b!==3);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(g.getScreenCTM().inverse());
    grip(hit,e=>{
      const p=local(e),dx=x(a)-p.x,dy=y(b)-p.y;
      return ev=>{
        const q=local(ev);
        return [Math.round((q.x+dx-176)/34),Math.round((166-q.y-dy)/34)];
      };
    },[g],{
      preview(snapshot,e,moved){
        if(!moved)return;
        const [u,v]=snapshot(e);
        if(valid(u,v))ctx.describePreview(paint(u,v).join(' '));
        else{paint(a,b);ctx.describePreview('Outside the site grid. No change.')}
      },
      clear(){paint(a,b);ctx.describePreview('')},
      finish(snapshot,e,moved){
        const [u,v]=snapshot(e);
        if(moved&&valid(u,v))show(u,v);
        return false;
      }
    });
    show(0,3,false);
    return ()=>show(0,3);
  }
  return {sites:{title:'Place a relay',instruction:'Drag the gold point P or step by kilometer. The midpoint is (0, 0). East and north are positive. Compare distances within three steps each way.',setup:sites}};
}
