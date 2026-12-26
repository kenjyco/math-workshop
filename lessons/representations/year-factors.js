export function specifications({element,button,svg,setAttributes}) {
  function units(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 360','aria-hidden':'true'});
    const ink='#223950',x=t=>56+22*t,y=v=>258-(v-80)*4.2;
    function label(x,y,s) {
      const el=svg(g,'text',{x,y});
      el.textContent=s;
      return el;
    }
    label(176,23,'Area (cm²)');
    for(let v=80;v<=130;v+=10){
      svg(g,'line',{x1:x(0),x2:x(12),y1:y(v),y2:y(v),stroke:v===100?ink:'#bbcbd4'});
      label(26,y(v)+5,v);
    }
    for(let t=0;t<=12;t+=2)label(x(t),284,t);
    label(176,311,'Months');
    const curve=svg(g,'path',{fill:'none',stroke:'#08656b','stroke-width':3});
    const dots=Array.from({length:13},(_,i)=>svg(g,'circle',{cx:x(i),r:5,stroke:ink,'stroke-width':2,fill:'#ffe0bc'}));
    const caption=label(176,343,'');
    let growth=true,n=2;
    const periods=[1,2,12];
    const controls=['Gain 21%','Lose 19%','Year','Half years','Months'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<2?i===0:growth,i<2?n:periods[i-2]));
      return b;
    });
    function show(up,count,announce=true) {
      growth=up;n=count;
      const b=up?1.21:0.81;
      const area=t=>100*b**(t/12);
      curve.setAttribute('d',Array.from({length:121},(_,i)=>(i?'L':'M')+x(i/10)+' '+y(area(i/10))).join(' '));
      dots.forEach((d,i)=>setAttributes(d,{cy:y(area(i)),visibility:i%(12/n)?'hidden':'visible'}));
      controls.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===(up?0:1)||periods[i-2]===n)));
      const value=(b**(1/n)).toFixed(n===12?6:2);
      const words=(up?'Growth':'Decay')+'. '+n+(n===1?' step':' equal steps')+' of '+12/n+(n===12?' month.':' months.');
      const math='100 × '+value+'^'+n+(n===12?' ≈ ':' = ')+(up?121:81)+' cm²';
      caption.textContent=math;
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(!up||n!==2);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(true,2,false);
    return ()=>show(true,2);
  }
  return {units:{title:'Repartition one year',instruction:'Choose a yearly change. Vary the interval between dots. Which factor changes, and what stays fixed at month 12?',setup:units}};
}
