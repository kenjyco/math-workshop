export function specifications({element,button,svg,setAttributes}) {
  function area(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 439','aria-hidden':'true'});
    const ink='#223950',teal='#08656b';
    function label(x,y,s) {
      const e=svg(g,'text',{x,y});
      e.textContent=s;
      return e;
    }
    label(176,21,'Area (m²)');
    const x=n=>53+22*n,y=n=>214-4.5*n;
    for(let i=0;i<=6;i++){
      const stroke=i?'#bbcbd5':ink;
      svg(g,'line',{x1:x(i*2),x2:x(i*2),y1:52,y2:214,stroke});
      svg(g,'line',{x1:53,x2:317,y1:y(i*6),y2:y(i*6),stroke});
      label(x(i*2),239,i*2);
      label(26,y(i*6)+5,i*6);
    }
    label(176,267,'Side (m)');
    svg(g,'path',{d:'M53 214 Q185 -110 317 214',stroke:teal,'stroke-width':3,fill:'none'});
    for(const cx of [53,317])svg(g,'circle',{cx,cy:214,r:5,stroke:ink,'stroke-width':2,fill:'white'});
    const chord=svg(g,'line',{stroke:'#944714','stroke-width':2.5});
    const marks=[0,1].map(()=>svg(g,'circle',{r:6,stroke:ink,fill:'#ffe0bc','stroke-width':2}));
    const gardens=[0,1].map(()=>svg(g,'rect',{fill:'#d3ede9',stroke:ink,'stroke-width':2}));
    const captions=[label(93,424,''),label(259,424,'')];
    const controls=[2,0,.5,1,4].map(d=>{
      const b=button(ctx.actions,'step',d+' m');
      b.addEventListener('click',()=>show(d));
      return {d,b};
    });
    function show(d,announce=true) {
      const amount=36-d*d;
      const h=y(amount);
      setAttributes(chord,{x1:x(6-d),x2:x(6+d),y1:h,y2:h});
      [6-d,6+d].forEach((u,j)=>{
        setAttributes(marks[j],{cx:x(u),cy:h,visibility:j&&!d?'hidden':'visible'});
        const v=12-u;
        setAttributes(gardens[j],{x:93+166*j-u*6,y:342-v*6,width:12*u,height:12*v});
        captions[j].textContent=u+' × '+v+' m²';
      });
      controls.forEach(c=>c.b.setAttribute('aria-pressed',String(c.d===d)));
      const words=d?'Exchanging the sides leaves area and perimeter unchanged.':'Both choices give the same square and the graph has one peak.';
      const math='36 − '+d+'² = '+amount+' m²';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(d!==2);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(2,false);
    return ()=>show(2);
  }
  return {area:{title:'Compare two widths',instruction:'Choose how far each width is from 6 m. Read the marked height and compare the two gardens.',setup:area}};
}
