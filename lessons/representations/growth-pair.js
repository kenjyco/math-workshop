export function specifications({element,button,svg,setAttributes}) {
  function bases(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 407','aria-hidden':'true'});
    const ink='#223950',x=u=>45+(u+4)*34,y=v=>318-(v+4)*34;
    const label=(x,y,s)=>{const l=svg(g,'text',{x,y});l.textContent=String(s).replace('-','−');return l};
    label(181,23,'y');label(333,187,'x');
    for(let i=-4;i<=4;i++){
      const pen={stroke:i?'#c5d4dc':ink,'stroke-width':i?1:2};
      svg(g,'line',{x1:x(i),x2:x(i),y1:y(-4),y2:y(4),...pen});
      svg(g,'line',{x1:x(-4),x2:x(4),y1:y(i),y2:y(i),...pen});
      label(x(i),341,i);label(22,y(i)+5,i);
    }
    svg(g,'line',{x1:45,x2:317,y1:318,y2:46,stroke:ink,'stroke-dasharray':'2 4','stroke-width':1.5});
    const curves=['#08656b','#944714'].map((stroke,i)=>svg(g,'path',{stroke,fill:'none','stroke-width':3,'stroke-dasharray':i?'6 3':'none'}));
    const link=svg(g,'line',{stroke:ink,'stroke-width':2});
    const dots=curves.map(()=>svg(g,'circle',{r:5,stroke:ink,'stroke-width':2,fill:'#ffe0bc'}));
    const caption=label(176,381,'');
    let sign=1,input=0;
    const controls=['Base 2','Base ½','Time −2','Time −1','Time 0','Time 1','Time 2'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<2?1-2*i:sign,i<2?input:i-4));return b;
    });
    function show(k,n,announce=true){
      sign=k;input=n;
      const pts=Array.from({length:361},(_,j)=>{
        const v=j/60-4;
        return [k*v,2**v];
      });
      curves.forEach((curve,i)=>curve.setAttribute('d',pts.map((p,j)=>(j?'L':'M')+x(p[i])+' '+y(p[1-i])).join(' ')));
      const v=2**(k*n);
      setAttributes(link,{x1:x(n),y1:y(v),x2:x(v),y2:y(n)});
      dots.forEach((p,i)=>setAttributes(p,{cx:x(i?v:n),cy:y(i?n:v)}));
      const math=('('+n+', '+v+') ↔ ('+v+', '+n+')').replaceAll('-','−');
      caption.textContent=math;
      const words=(k===1?'Doubling. Both increase.':'Halving. Both decrease.')+' '+(n===v?'The points coincide.':'The coordinates exchange places.');
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===(k===1?0:1)||j===n+4)));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(k!==1||!!n);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(1,0,false);return ()=>show(1,0);
  }
  return {bases:{title:'Read the rule in reverse',instruction:'Choose doubling or halving. Find a time on the solid exponential and its partner on the dashed logarithm. The diagonal is y = x.',setup:bases}};
}
