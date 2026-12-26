export function specifications({element,button,svg,setAttributes}) {
  function period(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 346','aria-hidden':'true'});
    const ink='#223950';
    const x=t=>49+8.5*t,y=p=>152-51*p;
    const label=(x,y,s)=>svg(g,'text',{x,y}).textContent=s;
    const positions=[0,2,0,-2,0,2,0,-2,0];
    label(176,23,'Position (km east)');
    const band=svg(g,'rect',{y:43,height:218,width:136,fill:'#d3ede9',stroke:'#08656b'});
    for(let i=0;i<=8;i++){
      const a=x(4*i);
      svg(g,'line',{x1:a,x2:a,y1:50,y2:254,stroke:i?'#b5cad2':ink});
      label(a,285,4*i);
    }
    for(let i=-2;i<=2;i++){
      svg(g,'line',{x1:49,x2:321,y1:y(i),y2:y(i),stroke:i?'#b5cad2':ink});
      label(24,y(i)+5,String(i).replace('-','−'));
    }
    label(176,319,'Minutes');
    svg(g,'polyline',{points:positions.map((p,i)=>x(4*i)+','+y(p)).join(' '),stroke:ink,fill:'none','stroke-width':3});
    const marks=Array.from({length:5},()=>svg(g,'circle',{r:6,fill:'#ffe0bc',stroke:ink,'stroke-width':2}));
    const controls=[0,4,8,16].map((t,i)=>{
      const b=button(ctx.actions,'step','Start at '+t);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const start=[0,4,8,16][i];
      band.setAttribute('x',x(start));
      const samples=positions.slice(start/4,start/4+5);
      marks.forEach((m,j)=>setAttributes(m,{cx:x(start+4*j),cy:y(samples[j])}));
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words=['The first cycle starts at zero heading east.','The window now starts at the eastern stop.',
        'Back at zero but heading west. The first arch is below zero.','All positions and directions match the first cycle.'][i];
      const math='Position (km) every 4 min · '+samples.join(', ').replace(/-/g,'−');
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {period:{title:'Test a time shift',instruction:'Choose a starting minute. Compare the highlighted 16 minutes with the first cycle.',setup:period}};
}
